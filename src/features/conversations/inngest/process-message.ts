import { inngest } from "@/inngest/client";
import { api } from "../../../../convex/_generated/api";
import { NonRetriableError } from "inngest";
import { convex } from "@/lib/convex-client";
import { Id } from "../../../../convex/_generated/dataModel";
import {
  CODING_AGENT_SYSTEM_PROMPT,
  TITLE_GENERATOR_SYSTEM_PROMPT,
} from "./constants";
import { DEFAULT_CONVERSATION_TITLE } from "../constants";
import { createAgent, createNetwork, openai } from "@inngest/agent-kit";
import { createReadFilesTool } from "./tools/read-files";
import { createListFileTool } from "./tools/list-files";
import { createUpdateFileTool } from "./tools/update-files";
import { createCreateFilesTool } from "./tools/create-files";
import { createCreateFolderTool } from "./tools/create-folder";
import { createRenameFileTool } from "./tools/rename-file";
import { createDeleteFilesTool } from "./tools/delete-files";
import { createScrapeUrlsTool } from "./tools/scrape-url";

interface MessageEvent {
  messageId: Id<"messages">;
  conversationId: Id<"conversations">;
  projectId: Id<"projects">;
  message: string;
}

const llm_model = openai({
  model: "deepseek-v4-flash",
  baseUrl: "https://api.deepseek.com",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

export const processMessage = inngest.createFunction(
  // configuration
  {
    id: "process-message",
    cancelOn: [
      {
        event: "message/cancel",
        if: "event.data.messageId == async.data.messageId",
      },
    ],
    onFailure: async ({ event, step }) => {
      const { messageId } = event.data.event.data as MessageEvent;
      const internalKey = process.env.POLARIS_CONVEX_INTERNAL_KEY;

      if (internalKey) {
        await convex.mutation(api.system.updateMessageContent, {
          internalKey,
          messageId,
          content:
            "Encountred an error while processing your request, let me know if you need anything else",
        });
      }
    },
  },
  // triggering event
  {
    event: "message/sent",
  },
  // actual handler
  async ({ event, step }) => {
    const { messageId, conversationId, projectId, message } =
      event.data as MessageEvent;
    const internalKey = process.env.POLARIS_CONVEX_INTERNAL_KEY;

    if (!internalKey) {
      throw new NonRetriableError(
        "POLARIS_CONVEX_INTERNAL_KEY is not configured",
      );
    }

    await step.sleep("wait-for-db-sync", "1s");

    // Get conversation  for title generation check
    const conversation = await step.run("get-conversation", async () => {
      return await convex.query(api.system.getConversationById, {
        internalKey,
        conversationId,
      });
    });

    if (!conversation) throw new NonRetriableError("Conversation not found");

    const recentMessages = await step.run("get-recent-messages", async () => {
      return await convex.query(api.system.getRecentMessages, {
        conversationId,
        internalKey,
        limits: 10,
      });
    });

    let systemPrompt = CODING_AGENT_SYSTEM_PROMPT;
    const contextMessages = recentMessages.filter(
      (msg) => msg._id !== messageId && msg.content.trim() !== "",
    );

    if (contextMessages.length > 0) {
      const historyText = contextMessages
        .map((msg) => `${msg.role.toUpperCase()}: ${msg.content}`)
        .join("\n\n");

      systemPrompt += `\n\n## Previous Conversation (for context only - do NOT repeat these responses):\n${historyText}\n\n## Current Request:\nRespond ONLY to the user's new message below. Do not repeat or reference your previous responses.`;

      const shouldGenerateTitle =
        conversation.title === DEFAULT_CONVERSATION_TITLE;

      if (shouldGenerateTitle) {
        // create agent
        const agent = createAgent({
          model: llm_model,
          name: "Title Generator",
          system: TITLE_GENERATOR_SYSTEM_PROMPT,
        });

        // generate title
        const { output } = await agent.run(message, { step });

        const textMessage = output.find(
          (m) => m.type === "text" && m.role === "assistant",
        );
        if (textMessage?.type === "text") {
          const title =
            typeof textMessage.content === "string"
              ? textMessage.content.trim()
              : textMessage.content
                  .map((c) => c.text)
                  .join("")
                  .trim();

          // update title in db
          if (title) {
            step.run("update-conversation-title", async () => {
              await convex.mutation(api.system.updateConversationTitle, {
                conversationId,
                internalKey,
                title,
              });
            });
          }
        }
      }
    }

    // create coding agent
    const codingAgent = createAgent({
      name: "polaris",
      description: "An Expert AI coding agent",
      model: llm_model,
      system: systemPrompt,
      tools: [
        createReadFilesTool({ internalKey }),
        createListFileTool({ internalKey, projectId }),
        createUpdateFileTool({ internalKey }),
        createCreateFilesTool({ internalKey, projectId }),
        createCreateFolderTool({ internalKey, projectId }),
        createRenameFileTool({ internalKey }),
        createDeleteFilesTool({ internalKey }),
        createScrapeUrlsTool(),
      ],
    });

    // Create network
    const network = createNetwork({
      name: "polaris-network",
      agents: [codingAgent],
      maxIter: 300,
      router: ({ network }) => {
        const lastResult = network.state.results.at(-1);
        const hasTextResponse = lastResult?.output.some(
          (m) => m.type === "text" && m.role === "assistant",
        );
        const hasToolCalls = lastResult?.output.some(
          (m) => m.type === "tool_call",
        );

        // break loop
        if (hasTextResponse && !hasToolCalls) {
          return undefined;
        }
        return codingAgent;
      },
    });

    const result = await network.run(message);
    const lastResult = result.state.results.at(-1);

    const textMessage = lastResult?.output.find(
      (m) => m.type === "text" && m.role === "assistant",
    );

    let assistantResponse =
      "I processed your request. let me know if you need anything else";

    if (textMessage?.type === "text") {
      assistantResponse =
        typeof textMessage.content === "string"
          ? textMessage.content
          : textMessage.content.map((c) => c.text).join("");
    }

    await step.run("update-assistant-message", async () => {
      convex.mutation(api.system.updateMessageContent, {
        internalKey,
        messageId,
        content: assistantResponse,
      });
    });
    console.log(assistantResponse);
    return { success: true, messageId, conversationId };
  },
);

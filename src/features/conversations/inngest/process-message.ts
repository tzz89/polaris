import { inngest } from "@/inngest/client";
import { api } from "../../../../convex/_generated/api";
import { NonRetriableError } from "inngest";
import { convex } from "@/lib/convex-client";
import { Id } from "../../../../convex/_generated/dataModel";

interface MessageEvent {
  messageId: Id<"messages">;
}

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
    const { messageId } = event.data as MessageEvent;
    const internalKey = process.env.POLARIS_CONVEX_INTERNAL_KEY;

    if (!internalKey) {
      throw new NonRetriableError(
        "POLARIS_CONVEX_INTERNAL_KEY is not configured",
      );
    }

    await step.sleep("fake ai processing", "5s");

    // await step.run("throw error", async () => {
    //   throw new NonRetriableError("Purposely throw");
    // });

    await step.run("update-assistant-message", async () => {
      convex.mutation(api.system.updateMessageContent, {
        internalKey,
        messageId,
        content: "AI processed this message ",
      });
    });
  },
);

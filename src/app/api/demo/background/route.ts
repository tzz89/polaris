//POST localhost:3000/api/demo/blocking
import { generateText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { inngest } from "@/inngest/client";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_GENERATIVE_AI_API_KEY!,
});

export async function POST() {
  await inngest.send({
    name: "demo/generate",
    data: {},
  });
  return Response.json({ status: "started" });
}

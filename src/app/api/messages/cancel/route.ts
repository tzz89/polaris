import { convex } from "@/lib/convex-client";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import z from "zod";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { inngest } from "@/inngest/client";

const requestSchema = z.object({
  projectId: z.string(),
});

export async function POST(request: Request) {
  const { userId } = await auth();

  // Check for auth
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 500 });
  }

  // Check if internal API key is set
  const internalKey = process.env.POLARIS_CONVEX_INTERNAL_KEY;
  if (!internalKey) {
    return NextResponse.json(
      { error: "Internal key not set" },
      { status: 500 },
    );
  }

  // parse ProjectId
  const body = await request.json();
  const { projectId } = requestSchema.parse(body);

  const processingMesssages = await convex.query(
    api.system.getProcessingMessages,
    {
      internalKey: internalKey,
      projectId: projectId as Id<"projects">,
    },
  );

  if (processingMesssages.length === 0)
    return NextResponse.json({ sucess: true, cancelled: false });

  const cancelledIds = await Promise.all(
    processingMesssages.map(async (msg) => {
      await inngest.send({
        name: "message/cancel",
        data: {
          messageId: msg._id,
        },
      });

      await convex.mutation(api.system.updateMessageStatus, {
        internalKey: internalKey,
        messageId: msg._id,
        status: "cancelled",
      });

      return msg._id;
    }),
  );

  return NextResponse.json({
    success: true,
    cancelled: true,
    messageIds: cancelledIds,
  });
}

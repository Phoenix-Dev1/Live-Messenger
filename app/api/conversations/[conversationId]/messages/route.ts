import { NextResponse } from "next/server";

import getConversationById, {
  isObjectId,
} from "@/app/actions/getConversationById";
import getMessages from "@/app/actions/getMessages";
import { fail, handler } from "@/app/libs/api";

interface Context {
  params: Promise<{ conversationId: string }>;
}

export const GET = handler(
  "MESSAGES_LIST",
  async (request: Request, { params }: Context) => {
    const conversation = await getConversationById(
      (await params).conversationId
    );
    if (!conversation) return fail("Not found", 404);

    const before = new URL(request.url).searchParams.get("before");
    if (before && !isObjectId(before)) return fail("Invalid data", 400);

    return NextResponse.json(
      await getMessages(conversation.id, before ?? undefined)
    );
  }
);

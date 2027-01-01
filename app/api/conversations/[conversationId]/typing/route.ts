import { NextResponse } from "next/server";

import getConversationById from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler } from "@/app/libs/api";
import { conversationChannel } from "@/app/libs/channels";
import { notify } from "@/app/libs/pusher-server";

interface Context {
  params: Promise<{ conversationId: string }>;
}

export const POST = handler(
  "TYPING",
  async (_request: Request, { params }: Context) => {
    const currentUser = await getCurrentUser();
    const conversation = await getConversationById(
      (await params).conversationId
    );
    if (!currentUser || !conversation) return fail("Not found", 404);

    await notify(conversationChannel(conversation.id), "typing", {
      id: currentUser.id,
      name: currentUser.name,
    });

    return NextResponse.json({ ok: true });
  }
);

import { NextResponse } from "next/server";

import getConversationById from "@/app/actions/getConversationById";
import { fail, handler } from "@/app/libs/api";
import { userChannel } from "@/app/libs/channels";
import prisma from "@/app/libs/prismadb";
import { notify } from "@/app/libs/pusher-server";

interface Context {
  params: Promise<{ conversationId: string }>;
}

export const DELETE = handler(
  "CONVERSATION_DELETE",
  async (_request: Request, { params }: Context) => {
    const conversation = await getConversationById(
      (await params).conversationId
    );
    if (!conversation) return fail("Not found", 404);

    await prisma.conversation.deleteMany({ where: { id: conversation.id } });

    await notify(
      conversation.users.map((user) => userChannel(user.id)),
      "conversation:remove",
      { id: conversation.id }
    );

    return NextResponse.json({ id: conversation.id });
  }
);

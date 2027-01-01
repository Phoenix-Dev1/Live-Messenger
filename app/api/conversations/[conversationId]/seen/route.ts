import { NextResponse } from "next/server";

import getConversationById from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler } from "@/app/libs/api";
import { conversationChannel, userChannel } from "@/app/libs/channels";
import prisma from "@/app/libs/prismadb";
import { notify } from "@/app/libs/pusher-server";
import { messageSelect } from "@/app/libs/selects";

interface Context {
  params: Promise<{ conversationId: string }>;
}

export const POST = handler(
  "MESSAGES_SEEN",
  async (_request: Request, { params }: Context) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return fail("Unauthorized", 401);

    const conversation = await getConversationById(
      (await params).conversationId
    );
    if (!conversation) return fail("Not found", 404);

    const lastMessage = await prisma.message.findFirst({
      where: { conversationId: conversation.id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { id: true, seenIds: true },
    });

    if (!lastMessage || lastMessage.seenIds.includes(currentUser.id)) {
      return NextResponse.json({ ok: true });
    }

    const message = await prisma.message.update({
      where: { id: lastMessage.id },
      data: { seen: { connect: { id: currentUser.id } } },
      select: messageSelect,
    });

    await Promise.all([
      notify(userChannel(currentUser.id), "conversation:update", {
        id: conversation.id,
        message,
      }),
      notify(conversationChannel(conversation.id), "message:update", message),
    ]);

    return NextResponse.json({ ok: true });
  }
);

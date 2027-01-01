import { NextResponse } from "next/server";

import getConversationById, {
  isObjectId,
} from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler, readBody } from "@/app/libs/api";
import { conversationChannel } from "@/app/libs/channels";
import prisma from "@/app/libs/prismadb";
import { notify } from "@/app/libs/pusher-server";
import { messageSelect } from "@/app/libs/selects";

interface Context {
  params: Promise<{ messageId: string }>;
}

export const POST = handler(
  "MESSAGE_LIKE",
  async (request: Request, { params }: Context) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return fail("Unauthorized", 401);

    const { messageId } = await params;
    const { liked } = await readBody(request);
    if (!isObjectId(messageId)) return fail("Not found", 404);

    const existing = await prisma.message.findUnique({
      where: { id: messageId },
      select: { conversationId: true, isSystem: true, likedIds: true },
    });
    if (
      !existing ||
      existing.isSystem ||
      !(await getConversationById(existing.conversationId))
    ) {
      return fail("Not found", 404);
    }

    const others = existing.likedIds.filter((id) => id !== currentUser.id);
    const message = await prisma.message.update({
      where: { id: messageId },
      data: { likedIds: { set: liked ? [...others, currentUser.id] : others } },
      select: messageSelect,
    });

    await notify(
      conversationChannel(message.conversationId),
      "message:update",
      message
    );

    return NextResponse.json(message);
  }
);

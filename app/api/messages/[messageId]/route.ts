import { NextResponse } from "next/server";

import { isObjectId } from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler, readBody } from "@/app/libs/api";
import { conversationChannel, userChannel } from "@/app/libs/channels";
import { EDIT_TIME_LIMIT, MAX_MESSAGE_LENGTH } from "@/app/libs/limits";
import prisma from "@/app/libs/prismadb";
import { notify } from "@/app/libs/pusher-server";
import { messageSelect } from "@/app/libs/selects";

interface Context {
  params: Promise<{ messageId: string }>;
}

const GRACE_PERIOD = 10 * 1000;

const findMessage = async (messageId: string) =>
  isObjectId(messageId)
    ? prisma.message.findUnique({
        where: { id: messageId },
        select: {
          ...messageSelect,
          conversation: { select: { userIds: true } },
        },
      })
    : null;

const latestMessage = (conversationId: string) =>
  prisma.message.findFirst({
    where: { conversationId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: messageSelect,
  });

export const PATCH = handler(
  "MESSAGE_EDIT",
  async (request: Request, { params }: Context) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return fail("Unauthorized", 401);

    const { body } = await readBody(request);
    const text = typeof body === "string" ? body.trim() : "";
    if (!text) return fail("A message can't be empty", 400);
    if (text.length > MAX_MESSAGE_LENGTH) {
      return fail(
        `Messages can have up to ${MAX_MESSAGE_LENGTH} characters`,
        400
      );
    }

    const existing = await findMessage((await params).messageId);
    if (!existing) return fail("Not found", 404);
    if (existing.senderId !== currentUser.id || existing.isSystem) {
      return fail("Forbidden", 403);
    }
    if (existing.image) return fail("Images can't be edited", 400);

    const age = Date.now() - existing.createdAt.getTime();
    if (age > EDIT_TIME_LIMIT + GRACE_PERIOD) {
      return fail("Messages can be edited for 5 minutes", 400);
    }

    const message = await prisma.message.update({
      where: { id: existing.id },
      data: { body: text, editedAt: new Date() },
      select: messageSelect,
    });
    const latest = await latestMessage(message.conversationId);

    await Promise.all([
      notify(
        conversationChannel(message.conversationId),
        "message:update",
        message
      ),
      latest?.id === message.id &&
        notify(
          existing.conversation.userIds.map(userChannel),
          "conversation:update",
          { id: message.conversationId, message }
        ),
    ]);

    return NextResponse.json(message);
  }
);

export const DELETE = handler(
  "MESSAGE_DELETE",
  async (_request: Request, { params }: Context) => {
    const currentUser = await getCurrentUser();
    if (!currentUser) return fail("Unauthorized", 401);

    const existing = await findMessage((await params).messageId);
    if (!existing) return fail("Not found", 404);
    if (existing.senderId !== currentUser.id || existing.isSystem) {
      return fail("Forbidden", 403);
    }

    await prisma.message.deleteMany({ where: { id: existing.id } });
    const message = await latestMessage(existing.conversationId);

    await Promise.all([
      notify(
        conversationChannel(existing.conversationId),
        "message:delete",
        existing.id
      ),
      notify(
        existing.conversation.userIds.map(userChannel),
        "conversation:update",
        { id: existing.conversationId, message, deletedId: existing.id }
      ),
    ]);

    return NextResponse.json({ id: existing.id });
  }
);

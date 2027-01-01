import { NextResponse } from "next/server";

import getConversationById from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler, readBody } from "@/app/libs/api";
import { conversationChannel, userChannel } from "@/app/libs/channels";
import { isAllowedImage } from "@/app/libs/images";
import { MAX_MESSAGE_LENGTH } from "@/app/libs/limits";
import prisma from "@/app/libs/prismadb";
import { notify } from "@/app/libs/pusher-server";
import { messageSelect } from "@/app/libs/selects";

/** Call events are worded here, so nobody can post a made-up system message. */
const callMessage = (name: string, call: unknown) => {
  const { type, seconds } = (call ?? {}) as Record<string, unknown>;

  if (type === "joined") return `${name} joined the video call`;
  if (type !== "left" || typeof seconds !== "number" || !(seconds >= 1)) {
    return null;
  }

  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${name} was in the call for ${minutes ? `${minutes}m ` : ""}${rest}s`;
};

export const POST = handler("MESSAGE_CREATE", async (request: Request) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return fail("Unauthorized", 401);

  const { message, image, conversationId, temporaryId, call } =
    await readBody(request);

  const isSystem = call !== undefined;
  const text = isSystem
    ? callMessage(currentUser.name || "Someone", call)
    : typeof message === "string"
      ? message.trim()
      : "";

  if (image ? !isAllowedImage(image) : !text) return fail("Invalid data", 400);
  if (text && text.length > MAX_MESSAGE_LENGTH) {
    return fail(`Messages can have up to ${MAX_MESSAGE_LENGTH} characters`, 400);
  }

  const conversation = await getConversationById(conversationId);
  if (!conversation) return fail("Not found", 404);

  const newMessage = await prisma.message.create({
    data: {
      body: text || null,
      image: image ? (image as string) : null,
      isSystem,
      conversation: { connect: { id: conversation.id } },
      sender: { connect: { id: currentUser.id } },
      seen: { connect: { id: currentUser.id } },
    },
    select: messageSelect,
  });

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { lastMessageAt: newMessage.createdAt },
  });

  const payload = {
    ...newMessage,
    ...(typeof temporaryId === "string" && {
      temporaryId: temporaryId.slice(0, 64),
    }),
  };

  await Promise.all([
    notify(conversationChannel(conversation.id), "messages:new", payload),
    notify(
      conversation.users.map((user) => userChannel(user.id)),
      "conversation:update",
      {
        id: conversation.id,
        lastMessageAt: newMessage.createdAt,
        message: newMessage,
      }
    ),
  ]);

  return NextResponse.json(payload);
});

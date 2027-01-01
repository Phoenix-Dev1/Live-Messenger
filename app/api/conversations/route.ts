import { NextResponse } from "next/server";

import getCurrentUser from "@/app/actions/getCurrentUser";
import { isObjectId } from "@/app/actions/getConversationById";
import { fail, handler, readBody } from "@/app/libs/api";
import { userChannel } from "@/app/libs/channels";
import prisma from "@/app/libs/prismadb";
import { notify } from "@/app/libs/pusher-server";
import { conversationSelect } from "@/app/libs/selects";

const create = async (userIds: string[], name?: string) => {
  const conversation = await prisma.conversation.create({
    data: {
      ...(name && { name, isGroup: true }),
      users: { connect: userIds.map((id) => ({ id })) },
    },
    select: conversationSelect,
  });

  await notify(userIds.map(userChannel), "conversation:new", {
    ...conversation,
    messages: [],
  });

  return NextResponse.json(conversation);
};

export const POST = handler("CONVERSATION_CREATE", async (request: Request) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return fail("Unauthorized", 401);

  const { userId, isGroup, members, name } = await readBody(request);

  const requested = isGroup
    ? Array.isArray(members)
      ? members.map((member) => member?.value)
      : []
    : [userId];

  if (!requested.every(isObjectId)) return fail("Invalid data", 400);

  const others = [...new Set(requested as string[])].filter(
    (id) => id !== currentUser.id
  );
  const groupName = typeof name === "string" ? name.trim() : "";

  if (isGroup ? others.length < 2 || !groupName : others.length !== 1) {
    return fail("Invalid data", 400);
  }

  const found = await prisma.user.count({ where: { id: { in: others } } });
  if (found !== others.length) return fail("User not found", 404);

  if (isGroup) {
    return create([...others, currentUser.id], groupName.slice(0, 80));
  }

  const existing = await prisma.conversation.findFirst({
    where: {
      OR: [
        { userIds: { equals: [currentUser.id, others[0]] } },
        { userIds: { equals: [others[0], currentUser.id] } },
      ],
    },
    select: conversationSelect,
  });

  return existing
    ? NextResponse.json(existing)
    : create([currentUser.id, others[0]]);
});

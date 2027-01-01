import prisma from "@/app/libs/prismadb";
import { conversationSelect } from "@/app/libs/selects";

import getCurrentUser from "./getCurrentUser";

const OBJECT_ID = /^[a-f\d]{24}$/i;

export const isObjectId = (id: unknown): id is string =>
  typeof id === "string" && OBJECT_ID.test(id);

/** Returns the conversation only if the signed-in user is part of it. */
const getConversationById = async (conversationId: unknown) => {
  const currentUser = await getCurrentUser();

  if (!currentUser || !isObjectId(conversationId)) {
    return null;
  }

  return prisma.conversation.findFirst({
    where: { id: conversationId, userIds: { has: currentUser.id } },
    select: conversationSelect,
  });
};

export default getConversationById;

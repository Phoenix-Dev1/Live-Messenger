import prisma from "@/app/libs/prismadb";
import { conversationSelect, messageSelect } from "@/app/libs/selects";

import getCurrentUser from "./getCurrentUser";

const getConversations = async () => {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return [];
  }

  return prisma.conversation.findMany({
    orderBy: { lastMessageAt: "desc" },
    where: { userIds: { has: currentUser.id } },
    select: {
      ...conversationSelect,
      messages: {
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 1,
        select: messageSelect,
      },
    },
  });
};

export default getConversations;

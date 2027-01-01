import prisma from "@/app/libs/prismadb";
import { MESSAGE_PAGE_SIZE } from "@/app/libs/limits";
import { messageSelect } from "@/app/libs/selects";

/**
 * Newest page of messages, oldest first, or the page before `before`.
 * Callers must check that the user belongs to the conversation.
 */
const getMessages = async (conversationId: string, before?: string) => {
  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MESSAGE_PAGE_SIZE + 1,
    ...(before && { cursor: { id: before }, skip: 1 }),
    select: messageSelect,
  });

  return {
    messages: rows.slice(0, MESSAGE_PAGE_SIZE).reverse(),
    hasMore: rows.length > MESSAGE_PAGE_SIZE,
  };
};

export default getMessages;

import {
  ConversationUpdate,
  FullConversationType,
  FullMessageType,
} from "@/app/types";

const time = (date: Date | string) => new Date(date).getTime();

/** Applies a live change to the chat list and keeps the newest chat on top. */
export const applyUpdate = (
  items: FullConversationType[],
  { id, message, lastMessageAt, deletedId }: ConversationUpdate
) =>
  items
    .map((item) => {
      if (item.id !== id) return item;

      const shown = item.messages[0];

      if (deletedId) {
        return shown?.id === deletedId
          ? { ...item, messages: message ? [message] : [] }
          : item;
      }

      // Events can arrive out of order; never go back to an older message.
      if (!message || (shown && time(message.createdAt) < time(shown.createdAt))) {
        return item;
      }

      return {
        ...item,
        messages: [message],
        lastMessageAt: lastMessageAt ?? item.lastMessageAt,
      };
    })
    .sort((a, b) => time(b.lastMessageAt) - time(a.lastMessageAt));

/** True when the latest message hasn't been seen by this user. */
export const isUnread = (
  { messages: [message] }: Pick<FullConversationType, "messages">,
  currentUserId: string
) => !!message && !message.seen.some((user) => user.id === currentUserId);

/** One line for the chat list. */
export const previewText = (
  message: FullMessageType | undefined,
  currentUserId: string
) => {
  if (!message) return "New chat";

  const text = message.image ? "Photo" : message.body ?? "";
  return message.senderId === currentUserId && !message.isSystem
    ? `You: ${text}`
    : text;
};

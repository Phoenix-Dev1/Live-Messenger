export const PRESENCE_CHANNEL = "presence-messenger";

const USER_PREFIX = "private-user-";
const CONVERSATION_PREFIX = "private-conversation-";

export const userChannel = (userId: string) => `${USER_PREFIX}${userId}`;

export const conversationChannel = (conversationId: string) =>
  `${CONVERSATION_PREFIX}${conversationId}`;

export const parseChannel = (channel: string) => {
  if (channel === PRESENCE_CHANNEL) {
    return { type: "presence" as const };
  }
  if (channel.startsWith(USER_PREFIX)) {
    return { type: "user" as const, id: channel.slice(USER_PREFIX.length) };
  }
  if (channel.startsWith(CONVERSATION_PREFIX)) {
    return {
      type: "conversation" as const,
      id: channel.slice(CONVERSATION_PREFIX.length),
    };
  }
  return null;
};

import type { Prisma } from "@prisma/client";

import type {
  conversationSelect,
  messageSelect,
  userSelect,
} from "@/app/libs/selects";

export type PublicUser = Prisma.UserGetPayload<{ select: typeof userSelect }>;

/** What the server returns for a message. */
export type MessageType = Prisma.MessageGetPayload<{
  select: typeof messageSelect;
}>;

/** A message in the browser: dates may be ISO strings after travelling as JSON. */
export type FullMessageType = Omit<MessageType, "createdAt" | "editedAt"> & {
  createdAt: Date | string;
  editedAt: Date | string | null;
  temporaryId?: string;
  status?: "sending" | "failed";
};

export type ConversationType = Prisma.ConversationGetPayload<{
  select: typeof conversationSelect;
}>;

export type FullConversationType = Omit<
  ConversationType,
  "createdAt" | "lastMessageAt"
> & {
  createdAt: Date | string;
  lastMessageAt: Date | string;
  /** Only the latest message, for the preview. */
  messages: FullMessageType[];
};

/** Live change to one row of the chat list. */
export type ConversationUpdate = {
  id: string;
  /** Present only when a new message was sent. */
  lastMessageAt?: Date | string;
  message: FullMessageType | null;
  /** Set when `message` takes the place of a deleted one. */
  deletedId?: string;
};

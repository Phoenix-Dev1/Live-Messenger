import type { Prisma } from "@prisma/client";

/**
 * The only fields that may leave the server.
 * A full User row holds the password hash and an ever-growing list of seen
 * message ids, which also pushes live events over Pusher's 10 KB limit.
 */
export const userSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export const messageSelect = {
  id: true,
  body: true,
  image: true,
  createdAt: true,
  editedAt: true,
  likedIds: true,
  isSystem: true,
  conversationId: true,
  senderId: true,
  sender: { select: { id: true, name: true, image: true } },
  seen: { select: { id: true, name: true } },
} satisfies Prisma.MessageSelect;

export const conversationSelect = {
  id: true,
  createdAt: true,
  lastMessageAt: true,
  name: true,
  isGroup: true,
  users: { select: userSelect },
} satisfies Prisma.ConversationSelect;

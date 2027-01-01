import { create } from "zustand";

import { mergeMessages, syncLatestPage } from "@/app/libs/messages";
import { FullMessageType } from "@/app/types";

interface Chat {
  messages: FullMessageType[];
  hasMore: boolean;
}

type Page = Chat;

interface MessageStore {
  /** Kept per conversation, so one chat never shows another chat's messages. */
  chats: Record<string, Chat | undefined>;
  editingMessage: FullMessageType | null;
  setEditingMessage: (message: FullMessageType | null) => void;
  sync: (conversationId: string, page: Page, knownIds?: Set<string>) => void;
  addEarlier: (conversationId: string, page: Page) => void;
  addMessage: (message: FullMessageType) => void;
  updateMessage: (message: FullMessageType) => void;
  setStatus: (
    conversationId: string,
    temporaryId: string,
    status: "sending" | "failed"
  ) => void;
  removeMessage: (conversationId: string, messageId: string) => void;
}

const EMPTY: Chat = { messages: [], hasMore: false };

const useMessageStore = create<MessageStore>((set) => {
  const change = (conversationId: string, run: (chat: Chat) => Chat) =>
    set((state) => ({
      chats: {
        ...state.chats,
        [conversationId]: run(state.chats[conversationId] ?? EMPTY),
      },
    }));

  return {
    chats: {},
    editingMessage: null,
    setEditingMessage: (message) => set({ editingMessage: message }),

    sync: (conversationId, page, knownIds) =>
      change(conversationId, (chat) => {
        const result = syncLatestPage(
          chat.messages,
          page,
          knownIds ?? new Set(chat.messages.map((m) => m.id))
        );
        return {
          messages: result.messages,
          hasMore: result.replacesHistory ? page.hasMore : chat.hasMore,
        };
      }),

    addEarlier: (conversationId, page) =>
      change(conversationId, (chat) => ({
        messages: mergeMessages(chat.messages, page.messages),
        hasMore: page.hasMore,
      })),

    addMessage: (message) =>
      change(message.conversationId, (chat) => ({
        ...chat,
        messages: mergeMessages(chat.messages, [message]),
      })),

    updateMessage: (message) =>
      change(message.conversationId, (chat) =>
        chat.messages.some((m) => m.id === message.id)
          ? { ...chat, messages: mergeMessages(chat.messages, [message]) }
          : chat
      ),

    setStatus: (conversationId, temporaryId, status) =>
      change(conversationId, (chat) => ({
        ...chat,
        // Only a message that is still pending; a live event may have confirmed it.
        messages: chat.messages.map((m) =>
          m.status && m.temporaryId === temporaryId ? { ...m, status } : m
        ),
      })),

    removeMessage: (conversationId, messageId) =>
      change(conversationId, (chat) => ({
        ...chat,
        messages: chat.messages.filter((m) => m.id !== messageId),
      })),
  };
});

export default useMessageStore;

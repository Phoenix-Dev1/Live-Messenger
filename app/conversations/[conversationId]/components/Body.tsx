"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useChannel from "@/app/hooks/useChannel";
import useMessageStore from "@/app/hooks/useMessageStore";
import { conversationChannel } from "@/app/libs/channels";
import { FullMessageType } from "@/app/types";

import MessageBox from "./MessageBox";

interface BodyProps {
  conversationId: string;
  initialPage: { messages: FullMessageType[]; hasMore: boolean };
}

/** How close to the end still counts as "reading the latest messages". */
const NEAR_BOTTOM = 150;

const Body: React.FC<BodyProps> = ({ conversationId, initialPage }) => {
  const currentUser = useCurrentUser();
  const chat = useMessageStore((state) => state.chats[conversationId]);
  const { sync, addEarlier, addMessage, updateMessage, removeMessage } =
    useMessageStore.getState();

  const { messages, hasMore } = chat ?? initialPage;

  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const heightBeforeEarlier = useRef<number | null>(null);
  const [isLoadingEarlier, setIsLoadingEarlier] = useState(false);

  useEffect(() => {
    sync(conversationId, initialPage);
  }, [conversationId, initialPage, sync]);

  const markSeen = useCallback(() => {
    // Not worth interrupting anyone: the next message or visit tries again.
    axios.post(`/api/conversations/${conversationId}/seen`).catch(() => {});
  }, [conversationId]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") markSeen();
    };
    onVisible();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [markSeen]);

  /** Fetches whatever was missed while the live connection was down. */
  const catchUp = async () => {
    const known = useMessageStore.getState().chats[conversationId];
    const knownIds = new Set(known?.messages.map((m) => m.id));
    try {
      const { data } = await axios.get(
        `/api/conversations/${conversationId}/messages`
      );
      sync(conversationId, data, knownIds);
    } catch {
      // The chat on screen stays as it is; the next reconnect tries again.
    }
  };

  useChannel(conversationChannel(conversationId), {
    "pusher:subscription_succeeded": catchUp,
    "messages:new": (message: FullMessageType) => {
      addMessage(message);
      if (
        message.senderId !== currentUser.id &&
        document.visibilityState === "visible"
      ) {
        markSeen();
      }
    },
    "message:update": updateMessage,
    "message:delete": (id: string) => removeMessage(conversationId, id),
  });

  const last = messages[messages.length - 1];
  const lastKey = last?.temporaryId ?? last?.id;
  const lastIsOwn = last?.senderId === currentUser.id;

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (element && (nearBottom.current || lastIsOwn)) {
      element.scrollTop = element.scrollHeight;
    }
  }, [lastKey, lastIsOwn]);

  // Keep the same message in view when earlier ones are added above it.
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (element && heightBeforeEarlier.current !== null) {
      element.scrollTop += element.scrollHeight - heightBeforeEarlier.current;
      heightBeforeEarlier.current = null;
    }
  }, [messages.length]);

  const loadEarlier = async () => {
    const oldest = messages.find((m) => !m.status);
    if (!oldest || isLoadingEarlier) return;

    setIsLoadingEarlier(true);
    try {
      const { data } = await axios.get(
        `/api/conversations/${conversationId}/messages`,
        { params: { before: oldest.id } }
      );
      heightBeforeEarlier.current = scrollRef.current?.scrollHeight ?? null;
      addEarlier(conversationId, data);
    } catch {
      toast.error("Couldn't load earlier messages");
    } finally {
      setIsLoadingEarlier(false);
    }
  };

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => {
        const { scrollHeight, scrollTop, clientHeight } = e.currentTarget;
        nearBottom.current =
          scrollHeight - scrollTop - clientHeight < NEAR_BOTTOM;
      }}
      // Scroll anchoring would adjust the position a second time.
      className="flex-1 overflow-y-auto [overflow-anchor:none]"
    >
      {hasMore && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={loadEarlier}
            disabled={isLoadingEarlier}
            className="text-sm text-sky-600 hover:text-sky-700 disabled:opacity-50 px-4 py-2"
          >
            {isLoadingEarlier ? "Loading..." : "Load earlier messages"}
          </button>
        </div>
      )}
      {messages.map((message, i) => (
        <MessageBox
          isLast={i === messages.length - 1}
          key={message.temporaryId ?? message.id}
          data={message}
        />
      ))}
      <div className="pt-6" />
    </div>
  );
};

export default Body;

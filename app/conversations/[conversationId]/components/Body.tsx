"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useChannel from "@/app/hooks/useChannel";
import useMessageStore from "@/app/hooks/useMessageStore";
import useInBrowser from "@/app/hooks/useInBrowser";
import LocalTime from "@/app/components/LocalTime";
import { conversationChannel } from "@/app/libs/channels";
import { TYPING_TIMEOUT } from "@/app/libs/limits";
import { isSameDay, isSameGroup } from "@/app/libs/messages";
import { FullMessageType } from "@/app/types";

import MessageBox from "./MessageBox";
import TypingIndicator from "./TypingIndicator";

interface BodyProps {
  conversationId: string;
  isGroup: boolean;
  initialPage: { messages: FullMessageType[]; hasMore: boolean };
}

/** How close to the end still counts as "reading the latest messages". */
const NEAR_BOTTOM = 150;

const Body: React.FC<BodyProps> = ({
  conversationId,
  isGroup,
  initialPage,
}) => {
  const currentUser = useCurrentUser();
  const chat = useMessageStore((state) => state.chats[conversationId]);
  const { sync, addEarlier, addMessage, updateMessage, removeMessage } =
    useMessageStore.getState();

  const { messages, hasMore } = chat ?? initialPage;

  const inBrowser = useInBrowser();
  const [typing, setTyping] = useState<{ id: string; name: string } | null>(
    null,
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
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
        `/api/conversations/${conversationId}/messages`,
      );
      sync(conversationId, data, knownIds);
    } catch {
      // The chat on screen stays as it is; the next reconnect tries again.
    }
  };

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyping(null), TYPING_TIMEOUT);
    return () => clearTimeout(timer);
  }, [typing]);

  useChannel(conversationChannel(conversationId), {
    "pusher:subscription_succeeded": catchUp,
    "messages:new": (message: FullMessageType) => {
      addMessage(message);
      setTyping((current) =>
        current?.id === message.senderId ? null : current,
      );
      if (
        message.senderId !== currentUser.id &&
        document.visibilityState === "visible"
      ) {
        markSeen();
      }
    },
    typing: (user: { id: string; name: string }) => {
      if (user.id !== currentUser.id) setTyping(user);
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

  // Stay on the latest message when something changes height: day labels, the
  // typing dots, a growing message box or the phone's keyboard.
  useEffect(() => {
    const element = scrollRef.current;
    const content = contentRef.current;
    if (!element || !content) return;

    const observer = new ResizeObserver(() => {
      if (nearBottom.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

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
        { params: { before: oldest.id } },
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
      <div
        ref={contentRef}
        className="min-h-full flex flex-col gap-[3px] px-4 md:px-12 pb-4"
      >
        {hasMore && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={loadEarlier}
              disabled={isLoadingEarlier}
              className="text-sm font-semibold min-h-[44px] rounded-full hover:bg-field disabled:opacity-50 px-5"
            >
              {isLoadingEarlier ? "Loading..." : "Load earlier messages"}
            </button>
          </div>
        )}
        {/* Keeps a short chat next to the message box. */}
        <div className="mt-auto" />
        {messages.map((message, i) => {
          const previous = messages[i - 1];
          const next = messages[i + 1];
          return (
            <Fragment key={message.temporaryId ?? message.id}>
              {/* Days depend on the visitor's time zone. */}
              {inBrowser && !isSameDay(previous, message) && (
                <p className="self-center text-sm text-dim pt-5 pb-1">
                  <LocalTime date={message.createdAt} style="day" />
                </p>
              )}
              <MessageBox
                data={message}
                isFirst={!isSameGroup(previous, message)}
                isLast={!isSameGroup(message, next)}
                isNewest={!next}
                showName={isGroup && message.senderId !== currentUser.id}
              />
            </Fragment>
          );
        })}
        {typing && <TypingIndicator name={typing.name} />}
      </div>
    </div>
  );
};

export default Body;

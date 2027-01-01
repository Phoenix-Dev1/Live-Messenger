import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { useCurrentUser } from "@/app/context/CurrentUserContext";
import { userChannel } from "@/app/libs/channels";
import { applyUpdate } from "@/app/libs/conversations";
import { ConversationUpdate, FullConversationType } from "@/app/types";

import useChannel from "./useChannel";

/** The signed-in user's chats, newest first, kept up to date live. */
const useLiveConversations = (
  initialItems: FullConversationType[],
  onRemove?: (id: string) => void
) => {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [items, setItems] = useState(initialItems);
  const hasConnected = useRef(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useChannel(userChannel(currentUser.id), {
    "pusher:subscription_succeeded": () => {
      // Back after a dropped connection: load whatever was missed.
      if (hasConnected.current) router.refresh();
      hasConnected.current = true;
    },
    "conversation:new": (conversation: FullConversationType) => {
      setItems((current) =>
        current.some((item) => item.id === conversation.id)
          ? current
          : [conversation, ...current]
      );
    },
    "conversation:update": (update: ConversationUpdate) => {
      setItems((current) => applyUpdate(current, update));
    },
    "conversation:remove": ({ id }: { id: string }) => {
      setItems((current) => current.filter((item) => item.id !== id));
      onRemove?.(id);
    },
  });

  return items;
};

export default useLiveConversations;

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import GroupAddIcon from "@/app/components/GroupAddIcon";
import IconButton from "@/app/components/IconButton";
import ListPanel from "@/app/components/sidebar/ListPanel";
import useConversation from "@/app/hooks/useConversation";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useChannel from "@/app/hooks/useChannel";
import { userChannel } from "@/app/libs/channels";
import { applyUpdate } from "@/app/libs/conversations";
import {
  ConversationUpdate,
  FullConversationType,
  PublicUser,
} from "@/app/types";

import ConversationBox from "./ConversationBox";
import GroupChatModal from "./GroupChatModal";

interface ConversationListProps {
  initialItems: FullConversationType[];
  users: PublicUser[];
}

const ConversationList: React.FC<ConversationListProps> = ({
  initialItems,
  users,
}) => {
  const currentUser = useCurrentUser();
  const [items, setItems] = useState(initialItems);
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const router = useRouter();

  const { conversationId, isOpen } = useConversation();

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const hasConnected = useRef(false);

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
          : [conversation, ...current],
      );
    },
    "conversation:update": (update: ConversationUpdate) => {
      setItems((current) => applyUpdate(current, update));
    },
    "conversation:remove": ({ id }: { id: string }) => {
      setItems((current) => current.filter((item) => item.id !== id));

      if (conversationId === id) {
        router.replace("/conversations");
      }
    },
  });

  const search = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      !search ||
      [
        item.name,
        item.messages[0]?.body,
        ...item.users
          .filter((user) => user.id !== currentUser.id)
          .map((user) => user.name),
      ].some((text) => text?.toLowerCase().includes(search)),
  );

  return (
    <>
      <GroupChatModal
        users={users}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
      <ListPanel
        title="Chats"
        isHidden={isOpen}
        search={{ value: query, onChange: setQuery, label: "Search chats" }}
        action={
          <IconButton label="New group" onClick={() => setIsModalOpen(true)}>
            <GroupAddIcon />
          </IconButton>
        }
      >
        {visible.map((item) => (
          <ConversationBox
            key={item.id}
            data={item}
            selected={conversationId === item.id}
          />
        ))}
        {!visible.length && (
          <p className="px-4 py-3 text-dim">
            {search
              ? "No chats match that."
              : "No chats yet. Open People to start one."}
          </p>
        )}
      </ListPanel>
    </>
  );
};

export default ConversationList;

"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MdOutlineGroupAdd } from "react-icons/md";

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
          : [conversation, ...current]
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

  return (
    <>
      <GroupChatModal
        users={users}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
      <aside
        className={clsx(
          `
        fixed
        inset-y-0
        pb-20
        lg:pb-0
        lg:left-20
        lg:w-80
        lg:block
        overflow-y-auto
        border-r
        border-gray-200
    `,
          isOpen ? "hidden" : "block w-full left-0"
        )}
      >
        <div className="px-5">
          <div className="flex justify-between mb-4 pt-4">
            <div
              className="
          text-2xl
          font-bold
          text-neutral-800
          "
            >
              Messages
            </div>
            <div
              onClick={() => {
                setIsModalOpen(true);
              }}
              className="
          rounded-full
          p-2
          bg-gray-100
          text-gray-600
          cursor-pointer
          hover:opacity-75
          transition
          "
            >
              <MdOutlineGroupAdd size={20} />
            </div>
          </div>
          {items.map((item) => (
            <ConversationBox
              key={item.id}
              data={item}
              selected={conversationId === item.id}
            />
          ))}
        </div>
      </aside>
    </>
  );
};

export default ConversationList;

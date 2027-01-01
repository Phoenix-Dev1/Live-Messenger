"use client";

import Avatar from "@/app/components/Avatar";
import useOtherUser from "@/app/hooks/useOtherUser";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  HiChevronLeft,
  HiEllipsisHorizontal,
} from "react-icons/hi2";
import AvatarGroup from "@/app/components/AvatarGroup";
import ProfileDrawer from "./ProfileDrawer";
import { useIsActive } from "@/app/hooks/useActiveList";
import { ConversationType } from "@/app/types";
import ChatVideoButton from "./ChatVideoButton";

interface HeaderProps {
  conversation: ConversationType;
}

const Header: React.FC<HeaderProps> = ({ conversation }) => {
  const otherUser = useOtherUser(conversation);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = useIsActive(otherUser?.id);

  const statusText = useMemo(() => {
    if (conversation.isGroup) {
      return `${conversation.users.length} members`;
    }

    return isActive ? "Active" : "Offline";
  }, [conversation, isActive]);


  return (
    <>
      <ProfileDrawer
        data={conversation}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
      <div
        className="
    bg-white
    w-full
    flex
    border-b-[1px]
    sm:px-4
    py-3
    px-4
    lg:px-6
    justify-between
    items-center
    shadow-sm
    "
      >
        <div className="flex gap-3 items-center">
          <Link
            className="
            lg:hidden
            block
            text-sky-500
            hover:text-sky-600
            transition
            cursor-pointer
            "
            href="/conversations"
          >
            <HiChevronLeft size={32} />
          </Link>
          {conversation.isGroup ? (
            <AvatarGroup users={conversation.users} />
          ) : (
            <Avatar user={otherUser} />
          )}
          <div className="flex flex-col">
            <div>{conversation.name || otherUser?.name}</div>

            <div
              className="
          text-sm
          font-light
          text-neutral-500
          "
            >
              {statusText}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ChatVideoButton />
          <button
            type="button"
            aria-label="Conversation details"
            onClick={() => setDrawerOpen(true)}
            className="text-sky-500 hover:text-sky-600 transition"
          >
            <HiEllipsisHorizontal size={32} />
          </button>
        </div>
      </div>
    </>
  );
};


export default Header;

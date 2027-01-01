"use client";

import { useState } from "react";
import Link from "next/link";
import { HiChevronLeft, HiEllipsisHorizontal } from "react-icons/hi2";

import Avatar from "@/app/components/Avatar";
import AvatarGroup from "@/app/components/AvatarGroup";
import IconButton from "@/app/components/IconButton";
import { useIsActive } from "@/app/hooks/useActiveList";
import useOtherUser from "@/app/hooks/useOtherUser";
import { ConversationType } from "@/app/types";

import ChatVideoButton from "./ChatVideoButton";
import ProfileDrawer from "./ProfileDrawer";

const Header = ({ conversation }: { conversation: ConversationType }) => {
  const otherUser = useOtherUser(conversation);
  const isActive = useIsActive(otherUser?.id);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <ProfileDrawer
        data={conversation}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
      <header className="h-[72px] shrink-0 flex items-center gap-3 px-3 lg:px-5 bg-chat border-b border-line">
        <Link
          href="/conversations"
          aria-label="Back to chats"
          className="lg:hidden w-9 h-11 grid place-items-center rounded-full"
        >
          <HiChevronLeft size={26} />
        </Link>
        {conversation.isGroup ? (
          <AvatarGroup users={conversation.users} />
        ) : (
          <Avatar user={otherUser} />
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-tight font-bold tracking-tight truncate">
            {conversation.name || otherUser?.name || "Deleted user"}
          </h2>
          <p className="text-sm text-dim">
            {conversation.isGroup
              ? `${conversation.users.length} members`
              : isActive
                ? "Online"
                : "Offline"}
          </p>
        </div>
        <ChatVideoButton />
        <IconButton
          label="Conversation details"
          onClick={() => setDrawerOpen(true)}
        >
          <HiEllipsisHorizontal size={26} />
        </IconButton>
      </header>
    </>
  );
};

export default Header;

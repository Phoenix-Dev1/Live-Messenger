"use client";

import { useState } from "react";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiChatBubbleOvalLeft, HiUsers } from "react-icons/hi2";

import Avatar from "@/app/components/Avatar";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useConversation from "@/app/hooks/useConversation";

import SettingsModal from "./SettingsModal";

const LINKS = [
  { href: "/conversations", label: "Chats", icon: HiChatBubbleOvalLeft },
  { href: "/users", label: "People", icon: HiUsers },
];

/** Sits under the list. On a phone it hides while a chat is open. */
const NavBar = () => {
  const currentUser = useCurrentUser();
  const pathname = usePathname();
  const { isOpen } = useConversation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
      <nav
        aria-label="Main"
        className={clsx(
          "fixed bottom-0 left-0 z-20 w-full lg:w-list h-[72px] px-4 items-center gap-2 bg-panel border-t lg:border-r border-line",
          isOpen ? "hidden lg:flex" : "flex"
        )}
      >
        {LINKS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={clsx(
                "flex-1 h-12 rounded-2xl flex items-center justify-center gap-2 font-semibold transition",
                isActive ? "bg-selected" : "text-dim hover:bg-hover"
              )}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          aria-label="Your profile and settings"
          title="Your profile and settings"
          onClick={() => setIsSettingsOpen(true)}
          className="rounded-2xl ml-2"
        >
          <Avatar user={currentUser} showStatus={false} />
        </button>
      </nav>
    </>
  );
};

export default NavBar;

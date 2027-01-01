"use client";

import { useState } from "react";

import Avatar from "@/app/components/Avatar";
import GroupAddIcon from "@/app/components/GroupAddIcon";
import LoadingModal from "@/app/components/LoadingModal";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import GroupChatModal from "@/app/conversations/components/GroupChatModal";
import useActiveList from "@/app/hooks/useActiveList";
import useInBrowser from "@/app/hooks/useInBrowser";
import useLiveConversations from "@/app/hooks/useLiveConversations";
import useOpenChat from "@/app/hooks/useOpenChat";
import { isUnread } from "@/app/libs/conversations";
import { FullConversationType, PublicUser } from "@/app/types";

import ChatCard from "./ChatCard";
import Scene from "./Scene";

const MAX_CARDS = 6;
const MAX_PEOPLE = 6;

const greetingFor = (hour: number) => {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
};

const summaryFor = (unread: number, chats: number) => {
  if (unread === 1) return "1 chat is waiting for you.";
  if (unread) return `${unread} chats are waiting for you.`;
  return chats
    ? "You're all caught up."
    : "Say hello to someone to get started.";
};

interface WelcomeProps {
  conversations: FullConversationType[];
  /** Left out where the list beside it already shows everyone. */
  users?: PublicUser[];
}

/** Fills the space beside the lists until a chat is opened. */
const Welcome: React.FC<WelcomeProps> = ({ conversations, users }) => {
  const currentUser = useCurrentUser();
  const online = useActiveList((state) => state.members);
  const items = useLiveConversations(conversations);
  const { openChat, isLoading } = useOpenChat();
  const [isGroupOpen, setIsGroupOpen] = useState(false);

  // The server doesn't know the visitor's local time.
  const inBrowser = useInBrowser();
  const hour = inBrowser ? new Date().getHours() : 9;
  const firstName = currentUser.name?.trim().split(/\s+/)[0];

  const active = items.filter((item) => item.messages.length);
  const unread = active.filter((item) => isUnread(item, currentUser.id));
  const recent = active.filter((item) => !unread.includes(item));
  // The chat list already shows recent chats, so there they only fill a gap.
  const showRecent = !users || !unread.length;

  const known = new Set(
    active
      .filter((item) => !item.isGroup)
      .flatMap((item) => item.users.map((user) => user.id)),
  );
  // Whoever is online first, then people without a chat yet.
  const rank = ({ id }: PublicUser) =>
    (online.includes(id) ? 0 : 2) + (known.has(id) ? 1 : 0);
  const people = [...(users ?? [])]
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, MAX_PEOPLE);

  return (
    <main className="h-full overflow-y-auto bg-chat">
      {isLoading && <LoadingModal />}
      <div className="relative h-[260px] overflow-hidden">
        <Scene hour={hour} />
        <div className="relative max-w-5xl mx-auto px-10 pt-14">
          <h2 className="text-4xl xl:text-5xl font-bold tracking-tight text-balance max-w-[62%] text-[#3a120a] dark:text-[#fff1ea]">
            {inBrowser ? greetingFor(hour) : "Hello"}
            {firstName && `, ${firstName}`}
          </h2>
          <p className="mt-2 text-lg text-[#5c2317] dark:text-[#f3d3c8]">
            {summaryFor(unread.length, active.length)}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-10 py-8 space-y-10">
        <Cards title="Waiting for you" items={unread} />
        {showRecent && (
          <Cards title="Pick up where you left off" items={recent} />
        )}

        {users && (
          <section>
            <h3 className="text-lg font-bold mb-3">Start something new</h3>
            <div className="flex flex-wrap gap-x-2 gap-y-4 -mx-2">
              <Tile label="New group" onClick={() => setIsGroupOpen(true)}>
                <span className="w-24 h-24 rounded-[32px] grid place-items-center border-2 border-dashed border-dim/50 text-accent">
                  <GroupAddIcon />
                </span>
              </Tile>
              {people.map((user) => (
                <Tile
                  key={user.id}
                  label={user.name || "Unnamed"}
                  onClick={() => openChat(user.id)}
                >
                  <Avatar user={user} size="lg" />
                </Tile>
              ))}
            </div>
            <GroupChatModal
              users={users}
              isOpen={isGroupOpen}
              onClose={() => setIsGroupOpen(false)}
            />
          </section>
        )}
      </div>
    </main>
  );
};

const Cards = ({
  title,
  items,
}: {
  title: string;
  items: FullConversationType[];
}) =>
  items.length ? (
    <section>
      <h3 className="text-lg font-bold mb-3">{title}</h3>
      <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
        {items.slice(0, MAX_CARDS).map((item) => (
          <ChatCard key={item.id} data={item} />
        ))}
      </div>
    </section>
  ) : null;

interface TileProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}

const Tile: React.FC<TileProps> = ({ label, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-[116px] flex flex-col items-center gap-2 p-2 rounded-3xl text-sm font-semibold text-center leading-tight hover:bg-hover transition"
  >
    {children}
    <span className="line-clamp-2">{label}</span>
  </button>
);

export default Welcome;

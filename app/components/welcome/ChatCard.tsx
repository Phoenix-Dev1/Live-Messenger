"use client";

import clsx from "clsx";
import Link from "next/link";

import Avatar from "@/app/components/Avatar";
import AvatarGroup from "@/app/components/AvatarGroup";
import LocalTime from "@/app/components/LocalTime";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useOtherUser from "@/app/hooks/useOtherUser";
import { isUnread, previewText } from "@/app/libs/conversations";
import { FullConversationType } from "@/app/types";

const ChatCard = ({ data }: { data: FullConversationType }) => {
  const currentUser = useCurrentUser();
  const otherUser = useOtherUser(data);
  const message = data.messages[0];
  const unread = isUnread(data, currentUser.id);

  // In a group, the card also says who wrote.
  const sender =
    data.isGroup && !message.isSystem && message.senderId !== currentUser.id
      ? message.sender.name
      : null;

  return (
    <Link
      href={`/conversations/${data.id}`}
      className="flex flex-col gap-3 p-4 rounded-3xl bg-panel border border-line hover:border-accent hover:-translate-y-0.5 transition"
    >
      <span className="flex items-center gap-3">
        {data.isGroup ? (
          <AvatarGroup users={data.users} />
        ) : (
          <Avatar user={otherUser} />
        )}
        <span className="min-w-0">
          <span className="block font-semibold truncate">
            {data.name || otherUser?.name || "Deleted user"}
          </span>
          <span className="block text-[13px] text-dim">
            <LocalTime date={message.createdAt} style="short" />
          </span>
        </span>
        {unread && (
          <span
            role="img"
            aria-label="Unread"
            className="ms-auto self-start mt-1.5 w-2.5 h-2.5 rounded-full bg-accent shrink-0"
          />
        )}
      </span>
      <span
        dir="auto"
        className={clsx(
          "line-clamp-2 break-words leading-snug",
          !unread && "text-dim",
        )}
      >
        {sender && `${sender}: `}
        {previewText(message, currentUser.id)}
      </span>
    </Link>
  );
};

export default ChatCard;

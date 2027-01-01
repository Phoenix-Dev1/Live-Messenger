"use client";

import clsx from "clsx";
import Link from "next/link";

import Avatar from "@/app/components/Avatar";
import AvatarGroup from "@/app/components/AvatarGroup";
import LocalTime from "@/app/components/LocalTime";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useOtherUser from "@/app/hooks/useOtherUser";
import { previewText } from "@/app/libs/conversations";
import { FullConversationType } from "@/app/types";

interface ConversationBoxProps {
  data: FullConversationType;
  selected?: boolean;
}

const ConversationBox: React.FC<ConversationBoxProps> = ({
  data,
  selected,
}) => {
  const currentUser = useCurrentUser();
  const otherUser = useOtherUser(data);

  const lastMessage = data.messages[0];
  const isUnread =
    !selected &&
    !!lastMessage &&
    !lastMessage.seen.some((user) => user.id === currentUser.id);

  return (
    <Link
      href={`/conversations/${data.id}`}
      aria-current={selected ? "page" : undefined}
      className={clsx(
        "flex items-center gap-3 px-3 py-2.5 rounded-2xl transition",
        selected ? "bg-selected" : "hover:bg-hover",
      )}
    >
      {data.isGroup ? (
        <AvatarGroup users={data.users} />
      ) : (
        <Avatar user={otherUser} />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex justify-between items-baseline gap-2">
          <p
            className={clsx(
              "truncate",
              isUnread ? "font-bold" : "font-semibold",
            )}
          >
            {data.name || otherUser?.name || "Deleted user"}
          </p>
          {lastMessage && (
            <span
              className={clsx(
                "text-[13px] shrink-0",
                isUnread ? "text-accent font-semibold" : "text-dim",
              )}
            >
              <LocalTime date={lastMessage.createdAt} style="short" />
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p
            dir="auto"
            className={clsx(
              "truncate text-sm",
              isUnread ? "font-semibold" : "text-dim",
            )}
          >
            {previewText(lastMessage, currentUser.id)}
          </p>
          {isUnread && (
            <span
              role="img"
              aria-label="Unread"
              className="w-2.5 h-2.5 rounded-full bg-accent shrink-0"
            />
          )}
        </div>
      </div>
    </Link>
  );
};

export default ConversationBox;

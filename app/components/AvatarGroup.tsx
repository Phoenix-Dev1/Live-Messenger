"use client";

import { useCurrentUser } from "@/app/context/CurrentUserContext";
import { PublicUser } from "@/app/types";

import Avatar from "./Avatar";

/** Two overlapping faces for a group chat. */
const AvatarGroup = ({ users }: { users: PublicUser[] }) => {
  const currentUser = useCurrentUser();
  const others = users.filter((user) => user.id !== currentUser.id);

  return (
    <div className="relative shrink-0 w-[46px] h-[46px]">
      {others.slice(0, 2).map((user, i) => (
        <div
          key={user.id}
          className={
            i
              ? "absolute right-0 bottom-0 rounded-xl ring-2 ring-panel"
              : "absolute left-0 top-0"
          }
        >
          <Avatar user={user} size="sm" showStatus={false} />
        </div>
      ))}
    </div>
  );
};

export default AvatarGroup;

"use client";

import Avatar from "@/app/components/Avatar";
import LoadingModal from "@/app/components/LoadingModal";
import { useIsActive } from "@/app/hooks/useActiveList";
import useOpenChat from "@/app/hooks/useOpenChat";
import { PublicUser } from "@/app/types";

const UserBox = ({ data }: { data: PublicUser }) => {
  const isActive = useIsActive(data.id);
  const { openChat, isLoading } = useOpenChat();

  return (
    <>
      {isLoading && <LoadingModal />}
      <button
        type="button"
        onClick={() => openChat(data.id)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-start hover:bg-hover transition"
      >
        <Avatar user={data} />
        <span className="min-w-0">
          <span className="block font-semibold truncate">
            {data.name || "Unnamed"}
          </span>
          <span className="block text-sm text-dim">
            {isActive ? "Online" : "Offline"}
          </span>
        </span>
      </button>
    </>
  );
};

export default UserBox;

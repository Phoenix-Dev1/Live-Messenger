"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

import Avatar from "@/app/components/Avatar";
import LoadingModal from "@/app/components/LoadingModal";
import { useIsActive } from "@/app/hooks/useActiveList";
import { PublicUser } from "@/app/types";

const UserBox = ({ data }: { data: PublicUser }) => {
  const router = useRouter();
  const isActive = useIsActive(data.id);
  const [isLoading, setIsLoading] = useState(false);

  const openChat = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post("/api/conversations", {
        userId: data.id,
      });
      // The spinner stays until the chat replaces this page.
      router.push(`/conversations/${response.data.id}`);
    } catch {
      toast.error("Couldn't open this chat");
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <LoadingModal />}
      <button
        type="button"
        onClick={openChat}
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

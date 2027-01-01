"use client";

import Avatar from "@/app/components/Avatar";
import LoadingModal from "@/app/components/LoadingModal";
import { PublicUser } from "@/app/types";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "react-hot-toast";

interface UserBoxProps {
  data: PublicUser;
}

const UserBox: React.FC<UserBoxProps> = ({ data }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = useCallback(() => {
    setIsLoading(true);

    axios
      .post("/api/conversations", {
        userId: data.id,
      })
      .then((response) => {
        // The spinner stays until the chat replaces this page.
        router.push(`/conversations/${response.data.id}`);
      })
      .catch(() => {
        toast.error("Couldn't open this chat");
        setIsLoading(false);
      });
  }, [data, router]);

  return (
    <>
      {isLoading && <LoadingModal />}
      <div
        onClick={handleClick}
        className="
          w-full
          relative
          flex
          items-center
          space-x-4
          bg-white
          p-3
          border
          border-transparent
          hover:border-ash-200
          hover:shadow-sm
          rounded-xl
          transition-all
          duration-200
          cursor-pointer
        "
      >
        <Avatar user={data} />
        <div className="min-w-0 flex-1">
          <div className="focus:outline-none">
            <div
              className="
         flex
         justify-between
         items-center
         mb-1
         "
            >
              <p
                className="
                text-sm
                font-medium
                text-gray-900
                "
              >
                {data.name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserBox;

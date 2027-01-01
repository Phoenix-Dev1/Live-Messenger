"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HiOutlineVideoCamera, HiOutlineVideoCameraSlash } from "react-icons/hi2";

import IconButton from "@/app/components/IconButton";

const ChatVideoButton = () => {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const isVideo = useSearchParams()?.get("video");

  const Icon = isVideo ? HiOutlineVideoCameraSlash : HiOutlineVideoCamera;

  return (
    <IconButton
      label={isVideo ? "End video call" : "Start video call"}
      onClick={() =>
        router.push(isVideo ? pathname : `${pathname}?video=true`)
      }
    >
      <Icon size={24} />
    </IconButton>
  );
};

export default ChatVideoButton;

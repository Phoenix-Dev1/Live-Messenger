"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { HiVideoCamera, HiVideoCameraSlash } from "react-icons/hi2";

export const ChatVideoButton = () => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const isVideo = searchParams?.get("video");

  const onClick = () => {
    router.push(isVideo ? pathname : `${pathname}?video=true`);
  };

  const Icon = isVideo ? HiVideoCameraSlash : HiVideoCamera;

  return (
    <button 
      onClick={onClick} 
      className="
        hover:opacity-75 
        transition 
        p-2 
        rounded-full 
        hover:bg-neutral-100
      "
      title={isVideo ? "End video call" : "Start video call"}
    >
      <Icon size={24} className="text-sky-500" />
    </button>
  );
};

export default ChatVideoButton;

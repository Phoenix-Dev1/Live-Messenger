"use client";

import clsx from "clsx";
import Image from "next/image";

import { PublicUser } from "@/app/types";
import { useIsActive } from "../hooks/useActiveList";
import { isAllowedImage } from "../libs/images";

const COLORS = [
  "bg-[#ffc83a] text-[#3a2500]",
  "bg-[#ff9a82] text-[#4a1006]",
  "bg-[#8fcbff] text-[#062a4d]",
  "bg-[#90dfb5] text-[#06351e]",
  "bg-[#cbb7ff] text-[#25114f]",
  "bg-[#f7b3d2] text-[#4b0a2b]",
];

const colorFor = (id: string) =>
  COLORS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLORS.length];

const SIZES = {
  sm: "w-8 h-8 rounded-xl text-sm",
  md: "w-[46px] h-[46px] rounded-2xl text-lg",
  lg: "w-24 h-24 rounded-[32px] text-4xl",
};

interface AvatarProps {
  user?: Pick<PublicUser, "id" | "image" | "name">;
  size?: keyof typeof SIZES;
  showStatus?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({
  user,
  size = "md",
  showStatus = true,
}) => {
  const isActive = useIsActive(user?.id) && showStatus;
  const initial = [...(user?.name?.trim() || "?")][0].toUpperCase();

  return (
    <div className="relative shrink-0">
      <div
        className={clsx(
          "relative overflow-hidden grid place-items-center font-bold select-none",
          SIZES[size],
          colorFor(user?.id ?? "")
        )}
      >
        {isAllowedImage(user?.image) ? (
          <Image
            alt=""
            src={user.image}
            fill
            sizes={size === "lg" ? "96px" : "46px"}
            className="object-cover"
          />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </div>
      {isActive && (
        <span
          title="Online"
          className="absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 rounded-full bg-online ring-[2.5px] ring-panel"
        />
      )}
    </div>
  );
};

export default Avatar;

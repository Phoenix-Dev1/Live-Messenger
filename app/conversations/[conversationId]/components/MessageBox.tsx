"use client";

import { memo, useEffect, useState } from "react";
import axios from "axios";
import clsx from "clsx";
import Image from "next/image";
import { toast } from "react-hot-toast";
import {
  HiHeart,
  HiOutlineHeart,
  HiOutlinePencil,
  HiOutlineTrash,
} from "react-icons/hi2";

import ConfirmDialog from "@/app/components/ConfirmDialog";
import IconButton from "@/app/components/IconButton";
import LocalTime from "@/app/components/LocalTime";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import useMessageStore from "@/app/hooks/useMessageStore";
import { retryMessage } from "@/app/hooks/useSendMessage";
import { isAllowedImage } from "@/app/libs/images";
import { EDIT_TIME_LIMIT } from "@/app/libs/limits";
import { FullMessageType } from "@/app/types";

import ImageModal from "./ImageModal";

interface MessageBoxProps {
  data: FullMessageType;
  /** First and last in a run of messages from the same person. */
  isFirst: boolean;
  isLast: boolean;
  isNewest: boolean;
  showName: boolean;
}

/** True until the message is too old to edit. */
const useCanEdit = (createdAt: Date | string, isEditable: boolean) => {
  const [canEdit, setCanEdit] = useState(false);

  useEffect(() => {
    const timeLeft = new Date(createdAt).getTime() + EDIT_TIME_LIMIT - Date.now();
    setCanEdit(isEditable && timeLeft > 0);
    if (!isEditable || timeLeft <= 0) return;

    const timer = setTimeout(() => setCanEdit(false), timeLeft);
    return () => clearTimeout(timer);
  }, [createdAt, isEditable]);

  return canEdit;
};

const MessageBox: React.FC<MessageBoxProps> = ({
  data,
  isFirst,
  isLast,
  isNewest,
  showName,
}) => {
  const currentUser = useCurrentUser();
  const { removeMessage, updateMessage, setEditingMessage } =
    useMessageStore.getState();

  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // Touch screens have no hover, so a tap shows the actions.
  const [showActions, setShowActions] = useState(false);

  const isOwn = data.senderId === currentUser.id;
  const isLiked = data.likedIds.includes(currentUser.id);
  const canEdit = useCanEdit(
    data.createdAt,
    isOwn && !data.image && !data.status
  );

  useEffect(() => {
    if (!showActions) return;
    const timer = setTimeout(() => setShowActions(false), 4000);
    return () => clearTimeout(timer);
  }, [showActions]);

  const seenBy = data.seen
    .filter((user) => user.id !== data.senderId)
    .map((user) => user.name)
    .join(", ");

  const toggleLike = async () => {
    const liked = !isLiked;
    const others = data.likedIds.filter((id) => id !== currentUser.id);
    updateMessage({
      ...data,
      likedIds: liked ? [...others, currentUser.id] : others,
    });
    try {
      await axios.post(`/api/messages/${data.id}/like`, { liked });
    } catch {
      updateMessage(data);
      toast.error("Couldn't update the like");
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await axios.delete(`/api/messages/${data.id}`);
      setIsConfirming(false);
      removeMessage(data.conversationId, data.id);
    } catch {
      toast.error("Couldn't delete this message");
    } finally {
      setIsDeleting(false);
    }
  };

  if (data.isSystem) {
    return (
      <p className="self-center text-center text-sm text-dim py-3">
        {data.body} at <LocalTime date={data.createdAt} />
      </p>
    );
  }

  return (
    <div
      className={clsx(
        "group flex flex-col max-w-[88%] md:max-w-[75%]",
        isOwn ? "self-end items-end" : "self-start items-start",
        isFirst && "mt-3"
      )}
    >
      <ConfirmDialog
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete this message?"
        text="It will be deleted for everyone. You can't undo this."
      />

      {showName && isFirst && (
        <p className="text-sm font-semibold text-dim ml-4 mb-1">
          {data.sender.name}
        </p>
      )}

      <div
        className={clsx(
          "flex items-center gap-1 max-w-full",
          isOwn && "flex-row-reverse"
        )}
      >
        <div
          className={clsx(
            "relative min-w-0 transition-opacity",
            data.status === "sending" && "opacity-60",
            data.likedIds.length > 0 && "mb-3"
          )}
        >
          {isAllowedImage(data.image) ? (
            <>
              <button
                type="button"
                aria-label="Open photo"
                onClick={() => setIsPhotoOpen(true)}
                className="block rounded-[20px] overflow-hidden bg-bubble"
              >
                <Image
                  alt="Photo"
                  src={data.image}
                  width={320}
                  height={320}
                  className="w-[min(320px,64vw)] aspect-square object-cover"
                />
              </button>
              <ImageModal
                src={data.image}
                isOpen={isPhotoOpen}
                onClose={() => setIsPhotoOpen(false)}
              />
            </>
          ) : (
            <div
              dir="auto"
              onClick={() => !data.status && setShowActions((shown) => !shown)}
              className={clsx(
                "px-4 py-2.5 rounded-[20px] whitespace-pre-wrap [overflow-wrap:anywhere]",
                isOwn ? "bg-accent text-on-accent" : "bg-bubble",
                !isLast && (isOwn ? "rounded-br-md" : "rounded-bl-md")
              )}
            >
              {data.body}
            </div>
          )}
          {data.likedIds.length > 0 && (
            <span
              aria-label={`${data.likedIds.length} likes`}
              role="img"
              className={clsx(
                "absolute -bottom-3.5 flex items-center gap-1 h-6 px-1.5 rounded-full bg-panel border border-line text-[13px] font-semibold",
                isOwn ? "left-2" : "right-2"
              )}
            >
              <HiHeart size={14} className="text-[#e5334b]" />
              {data.likedIds.length > 1 && data.likedIds.length}
            </span>
          )}
        </div>

        {!data.status && (
          <div
            className={clsx(
              "flex shrink-0 text-dim transition-opacity focus-within:opacity-100 focus-within:pointer-events-auto",
              showActions
                ? "opacity-100"
                : "opacity-0 pointer-events-none [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:pointer-events-auto"
            )}
          >
            <IconButton
              label={isLiked ? "Remove like" : "Like"}
              aria-pressed={isLiked}
              onClick={toggleLike}
              className="!w-9"
            >
              {isLiked ? (
                <HiHeart size={20} className="text-[#e5334b]" />
              ) : (
                <HiOutlineHeart size={20} />
              )}
            </IconButton>
            {canEdit && (
              <IconButton
                label="Edit message"
                onClick={() => setEditingMessage(data)}
                className="!w-9"
              >
                <HiOutlinePencil size={18} />
              </IconButton>
            )}
            {isOwn && (
              <IconButton
                label="Delete message"
                onClick={() => setIsConfirming(true)}
                className="!w-9"
              >
                <HiOutlineTrash size={18} />
              </IconButton>
            )}
          </div>
        )}
      </div>

      {data.status === "failed" ? (
        <p className="flex gap-3 text-sm mt-1 mx-2">
          <span className="text-accent font-semibold">Not sent</span>
          <button
            type="button"
            onClick={() => retryMessage(data)}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => removeMessage(data.conversationId, data.id)}
            className="underline underline-offset-2"
          >
            Discard
          </button>
        </p>
      ) : (
        (isLast || data.editedAt) && (
          <p className="flex flex-wrap gap-x-2 text-[13px] text-dim mt-1 mx-3">
            <LocalTime date={data.createdAt} />
            {data.editedAt && <span>edited</span>}
            {isNewest && isOwn && seenBy && <span>{`Seen by ${seenBy}`}</span>}
          </p>
        )
      )}
    </div>
  );
};

export default memo(MessageBox);

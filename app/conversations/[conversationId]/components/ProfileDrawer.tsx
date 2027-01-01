"use client";

import { useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { HiOutlineTrash, HiXMark } from "react-icons/hi2";

import Avatar from "@/app/components/Avatar";
import Button from "@/app/components/Button";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import IconButton from "@/app/components/IconButton";
import LocalTime from "@/app/components/LocalTime";
import useOtherUser from "@/app/hooks/useOtherUser";
import { ConversationType } from "@/app/types";

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  data: ConversationType;
}

const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  const router = useRouter();
  const otherUser = useOtherUser(data);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteChat = async () => {
    setIsDeleting(true);
    try {
      await axios.delete(`/api/conversations/${data.id}`);
      router.replace("/conversations");
      router.refresh();
    } catch {
      toast.error("Couldn't delete this chat");
      setIsDeleting(false);
    }
  };

  return (
    <>
      <ConfirmDialog
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={deleteChat}
        isLoading={isDeleting}
        title="Delete this chat?"
        text="It will be deleted for everyone in it. You can't undo this."
      />
      <Dialog open={isOpen} onClose={onClose} className="relative z-40">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-black/40 transition duration-300 data-[closed]:opacity-0"
        />
        <DialogPanel
          transition
          className="fixed inset-y-0 right-0 w-full max-w-sm bg-panel text-ink p-6 flex flex-col overflow-y-auto shadow-2xl transition duration-300 ease-out data-[closed]:translate-x-full"
        >
          <IconButton
            label="Close"
            onClick={onClose}
            className="self-end -mr-2"
          >
            <HiXMark size={24} />
          </IconButton>
          <div className="flex flex-col items-center gap-4 text-center">
            {!data.isGroup && (
              <Avatar user={otherUser} size="lg" showStatus={false} />
            )}
            <DialogTitle className="text-2xl font-bold tracking-tight">
              {data.name || otherUser?.name || "Deleted user"}
            </DialogTitle>
          </div>
          {data.isGroup ? (
            <ul className="mt-6 space-y-4">
              {data.users.map((user) => (
                <li key={user.id} className="flex items-center gap-3">
                  <Avatar user={user} />
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{user.name}</p>
                    <p className="text-sm text-dim truncate">{user.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            otherUser && (
              <dl className="mt-6 space-y-4">
                <div>
                  <dt className="text-sm text-dim">Email</dt>
                  <dd className="break-words">{otherUser.email}</dd>
                </div>
                <div>
                  <dt className="text-sm text-dim">Joined</dt>
                  <dd>
                    <LocalTime date={otherUser.createdAt} style="day" />
                  </dd>
                </div>
              </dl>
            )
          )}
          <div className="mt-auto pt-8">
            <Button
              secondary
              fullWidth
              onClick={() => {
                onClose();
                setIsConfirming(true);
              }}
              className="gap-2"
            >
              <HiOutlineTrash size={20} />
              Delete chat
            </Button>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  );
};

export default ProfileDrawer;

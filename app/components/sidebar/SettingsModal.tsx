"use client";

import { useState } from "react";
import axios from "axios";
import { signOut } from "next-auth/react";
import { CldUploadButton } from "next-cloudinary";
import { useRouter } from "next/navigation";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import toast from "react-hot-toast";

import Avatar from "@/app/components/Avatar";
import Button from "@/app/components/Button";
import Modal from "@/app/components/Modal";
import Input from "@/app/components/inputs/Input";
import { useCurrentUser } from "@/app/context/CurrentUserContext";
import { UPLOAD_PRESET } from "@/app/libs/images";

import ThemePicker from "./ThemePicker";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const currentUser = useCurrentUser();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FieldValues>({
    defaultValues: { name: currentUser.name, image: currentUser.image },
  });

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    setIsLoading(true);
    try {
      await axios.post("/api/settings", data);
      router.refresh();
      onClose();
    } catch {
      toast.error("Your changes weren't saved");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Your profile">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center gap-5">
          <Avatar
            user={{ ...currentUser, image: watch("image") }}
            size="lg"
            showStatus={false}
          />
          <div className="min-w-0">
            <p className="text-dim truncate mb-2">{currentUser.email}</p>
            <CldUploadButton
              options={{ maxFiles: 1 }}
              onSuccess={(result: any) =>
                setValue("image", result?.info?.secure_url)
              }
              uploadPreset={UPLOAD_PRESET}
              className="min-h-[44px] px-5 rounded-full bg-field hover:bg-selected font-semibold transition"
            >
              Change photo
            </CldUploadButton>
          </div>
        </div>
        <Input
          disabled={isLoading}
          label="Name"
          id="name"
          errors={errors}
          required
          register={register}
        />
        <div>
          <p className="text-sm font-semibold mb-1.5">Theme</p>
          <ThemePicker />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            secondary
            disabled={isLoading}
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            Sign out
          </Button>
          <Button disabled={isLoading} type="submit">
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default SettingsModal;

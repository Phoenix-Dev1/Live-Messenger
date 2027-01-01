"use client";

import Button from "@/app/components/Button";
import Modal from "@/app/components/Modal";
import Input from "@/app/components/inputs/Input";
import Select from "@/app/components/inputs/Select";
import { PublicUser } from "@/app/types";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { toast } from "react-hot-toast";

interface GroupChatModalProps {
  isOpen?: boolean;
  onClose: () => void;
  users: PublicUser[];
}

const GroupChatModal: React.FC<GroupChatModalProps> = ({
  isOpen,
  onClose,
  users,
}) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<FieldValues>({
    defaultValues: {
      name: "",
      members: [],
    },
  });

  const members = watch("members");
  const canCreate = members.length >= 2;

  const onSubmit: SubmitHandler<FieldValues> = (data) => {
    setIsLoading(true);

    axios
      .post("/api/conversations", {
        ...data,
        isGroup: true,
      })
      .then((response) => {
        reset();
        onClose();
        router.push(`/conversations/${response.data.id}`);
      })
      .catch(() => toast.error("Something went wrong"))
      .finally(() => setIsLoading(false));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New group">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          register={register}
          label="Group name"
          id="name"
          autoComplete="off"
          disabled={isLoading}
          required
          errors={errors}
        />
        <Select
          disabled={isLoading}
          label="People (at least two)"
          options={users.map((user) => ({
            value: user.id,
            label: user.name || "Unnamed",
          }))}
          onChange={(value) => setValue("members", value)}
          value={members}
        />
        <Button fullWidth disabled={isLoading || !canCreate} type="submit">
          Create group
        </Button>
      </form>
    </Modal>
  );
};

export default GroupChatModal;

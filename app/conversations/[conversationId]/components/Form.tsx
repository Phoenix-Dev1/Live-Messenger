"use client";

import { useEffect, useRef } from "react";
import axios from "axios";
import { CldUploadButton } from "next-cloudinary";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { HiArrowUp, HiCheck, HiOutlinePhoto, HiXMark } from "react-icons/hi2";

import IconButton from "@/app/components/IconButton";
import useMessageStore from "@/app/hooks/useMessageStore";
import useSendMessage from "@/app/hooks/useSendMessage";
import { UPLOAD_PRESET } from "@/app/libs/images";
import { TYPING_INTERVAL } from "@/app/libs/limits";

import MessageInput from "./MessageInput";

interface FormProps {
  conversationId: string;
}

const Form: React.FC<FormProps> = ({ conversationId }) => {
  const editingMessage = useMessageStore((state) => state.editingMessage);
  const { setEditingMessage, updateMessage } = useMessageStore.getState();
  const send = useSendMessage(conversationId);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    watch,
    formState: { isSubmitting },
  } = useForm<FieldValues>({ defaultValues: { message: "" } });

  const messageValue = watch("message");

  useEffect(() => {
    setValue("message", editingMessage?.body ?? "");
    if (editingMessage) setFocus("message");
  }, [editingMessage, setValue, setFocus]);

  // Leaving the chat cancels an edit that was in progress.
  useEffect(() => () => setEditingMessage(null), [setEditingMessage]);

  const lastTyping = useRef(0);
  const announceTyping = () => {
    const now = Date.now();
    if (editingMessage || now - lastTyping.current < TYPING_INTERVAL) return;
    lastTyping.current = now;
    axios.post(`/api/conversations/${conversationId}/typing`).catch(() => {});
  };

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    const text = data.message.trim();
    if (!text) return;

    if (!editingMessage) {
      setValue("message", "");
      lastTyping.current = 0;
      send({ body: text });
      return;
    }

    if (isSubmitting) return;

    try {
      const response = await axios.patch(`/api/messages/${editingMessage.id}`, {
        body: text,
      });
      updateMessage(response.data);
      setEditingMessage(null);
    } catch (error) {
      const reason =
        axios.isAxiosError(error) && typeof error.response?.data === "string"
          ? error.response.data
          : "";
      toast.error(reason || "Your change wasn't saved");
    }
  };

  const handleUpload = (result: any) => {
    const image = result?.info?.secure_url;
    if (image) send({ image });
  };

  return (
    <div className="shrink-0 px-3 md:px-10 pb-3 md:pb-4 pt-1">
      {editingMessage && (
        <div className="flex items-center justify-between gap-3 pl-5 mb-1 text-sm">
          <p className="truncate">
            <span className="font-semibold">Editing: </span>
            <span className="text-dim">{editingMessage.body}</span>
          </p>
          <IconButton
            label="Cancel editing"
            onClick={() => setEditingMessage(null)}
          >
            <HiXMark size={20} />
          </IconButton>
        </div>
      )}
      <div className="flex items-end gap-1 p-1.5 rounded-[28px] bg-panel border border-line focus-within:border-accent transition-colors">
        <CldUploadButton
          options={{ maxFiles: 1 }}
          onSuccess={handleUpload}
          uploadPreset={UPLOAD_PRESET}
          className="w-11 h-11 shrink-0 rounded-full grid place-items-center hover:bg-field transition"
        >
          <HiOutlinePhoto size={24} aria-hidden="true" />
          <span className="sr-only">Add a photo</span>
        </CldUploadButton>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex items-end gap-1 flex-1 min-w-0"
        >
          <MessageInput
            id="message"
            register={register}
            value={messageValue}
            onType={announceTyping}
          />
          <IconButton
            type="submit"
            label={editingMessage ? "Save changes" : "Send"}
            className="bg-accent text-on-accent hover:bg-accent hover:brightness-105"
          >
            {editingMessage ? (
              <HiCheck size={22} />
            ) : (
              <HiArrowUp size={22} />
            )}
          </IconButton>
        </form>
      </div>
    </div>
  );
};

export default Form;

"use client";

import { useEffect } from "react";
import axios from "axios";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { HiPaperAirplane, HiPhoto, HiXMark } from "react-icons/hi2";
import { CldUploadButton } from "next-cloudinary";
import { toast } from "react-hot-toast";

import useMessageStore from "@/app/hooks/useMessageStore";
import useSendMessage from "@/app/hooks/useSendMessage";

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
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({
    defaultValues: {
      message: "",
    },
  });

  const messageValue = watch("message");

  useEffect(() => {
    if (editingMessage) {
      setValue("message", editingMessage.body ?? "");
    } else {
      setValue("message", "");
    }
  }, [editingMessage, setValue]);

  // Leaving the chat cancels an edit that was in progress.
  useEffect(() => () => setEditingMessage(null), [setEditingMessage]);

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    const text = data.message.trim();
    if (!text) return;

    if (!editingMessage) {
      setValue("message", "");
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
      toast.success("Message updated");
    } catch (error) {
      const reason =
        axios.isAxiosError(error) && typeof error.response?.data === "string"
          ? error.response.data
          : "";
      toast.error(reason || "Failed to update message");
    }
  };

  const handleUpload = (result: any) => {
    const image = result?.info?.secure_url;
    if (image) send({ image });
  };

  return (
    <div className="relative">
      {editingMessage && (
        <div className="absolute bottom-full left-0 w-full bg-sky-50 border-t border-sky-100 py-2 px-4 flex items-center justify-between animate-in slide-in-from-bottom-2 fade-in duration-200">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-sky-600 uppercase tracking-wider">Editing Message</span>
            <span className="text-xs text-gray-600 truncate max-w-[300px] italic">
              &quot;{editingMessage.body}&quot;
            </span>
          </div>
          <button
            type="button"
            aria-label="Cancel editing"
            onClick={() => setEditingMessage(null)}
            className="text-gray-400 hover:text-gray-600 transition p-1"
          >
            <HiXMark size={20} />
          </button>
        </div>
      )}
      <div
        className="
          py-4
          px-4
          bg-white
          border-t
          flex
          items-center
          gap-2
          lg:gap-4
          w-full
        "
      >
        <CldUploadButton
          options={{ maxFiles: 1 }}
          onSuccess={handleUpload}
          uploadPreset="ctcojbf8"
        >
          <HiPhoto size={30} className="text-sky-500" />
        </CldUploadButton>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex items-center gap-2 lg:gap-4 w-full"
        >
          <MessageInput
            id="message"
            register={register}
            errors={errors}
            required
            value={messageValue}
            placeholder={editingMessage ? "Edit message" : "Write a message"}
          />
          <button
            type="submit"
            aria-label="Send"
            className="
              rounded-full
              p-2
              bg-sky-500
              cursor-pointer
              hover:bg-sky-600
              transition
              flex-shrink-0
            "
          >
            <HiPaperAirplane size={18} className="text-white rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Form;



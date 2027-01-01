"use client";

import { useEffect, useRef } from "react";
import { FieldValues, UseFormRegister } from "react-hook-form";

import { MAX_MESSAGE_LENGTH } from "@/app/libs/limits";

interface MessageInputProps {
  id: string;
  register: UseFormRegister<FieldValues>;
  value: string;
  onType: () => void;
}

const MAX_HEIGHT = 150;

const MessageInput: React.FC<MessageInputProps> = ({
  id,
  register,
  value,
  onType,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const { ref, onChange, ...rest } = register(id);

  // Grows with the text.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  return (
    <textarea
      id={id}
      dir="auto"
      rows={1}
      maxLength={MAX_MESSAGE_LENGTH}
      placeholder="Write a message"
      aria-label="Write a message"
      {...rest}
      ref={(element) => {
        ref(element);
        textareaRef.current = element;
      }}
      onChange={(e) => {
        onChange(e);
        if (e.target.value.trim()) onType();
      }}
      onKeyDown={(e) => {
        // While an IME is composing, Enter picks a word instead of sending.
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault();
          e.currentTarget.form?.requestSubmit();
        }
      }}
      className="block flex-1 min-w-0 bg-transparent px-2 py-2.5 text-base leading-6 resize-none outline-none placeholder:text-dim"
    />
  );
};

export default MessageInput;

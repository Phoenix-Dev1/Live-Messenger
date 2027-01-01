import { useCallback } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";

import { useCurrentUser } from "@/app/context/CurrentUserContext";
import { FullMessageType } from "@/app/types";

import useMessageStore from "./useMessageStore";

/** One at a time, so quick messages are saved in the order they were typed. */
let queue: Promise<unknown> = Promise.resolve();

const post = (message: FullMessageType) => {
  const { addMessage, setStatus } = useMessageStore.getState();
  const { conversationId, temporaryId } = message;

  const send = async () => {
    try {
      const { data } = await axios.post(
        "/api/messages",
        {
          message: message.body,
          image: message.image,
          conversationId,
          temporaryId,
        },
        { timeout: 20000 }
      );
      addMessage(data);
    } catch (error) {
      setStatus(conversationId, temporaryId!, "failed");
      toast.error(
        axios.isAxiosError(error) && error.response?.status === 400
          ? String(error.response.data)
          : "Your message wasn't sent"
      );
    }
  };

  queue = queue.then(send);
};

export const retryMessage = (message: FullMessageType) => {
  useMessageStore
    .getState()
    .setStatus(message.conversationId, message.temporaryId!, "sending");
  post(message);
};

/** Shows the message right away and sends it in the background. */
const useSendMessage = (conversationId: string) => {
  const currentUser = useCurrentUser();

  return useCallback(
    (content: { body?: string; image?: string }) => {
      const temporaryId = `temp-${crypto.randomUUID()}`;
      const now = new Date();
      const message: FullMessageType = {
        id: temporaryId,
        temporaryId,
        status: "sending",
        body: content.body ?? null,
        image: content.image ?? null,
        createdAt: now,
        editedAt: null,
        likedIds: [],
        isSystem: false,
        conversationId,
        senderId: currentUser.id,
        sender: currentUser,
        seen: [],
      };

      useMessageStore.getState().addMessage(message);
      post(message);
    },
    [conversationId, currentUser]
  );
};

export default useSendMessage;

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

/** Opens the private chat with someone, creating it the first time. */
const useOpenChat = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const openChat = async (userId: string) => {
    setIsLoading(true);
    try {
      const response = await axios.post("/api/conversations", { userId });
      // The spinner stays until the chat replaces this page.
      router.push(`/conversations/${response.data.id}`);
    } catch {
      toast.error("Couldn't open this chat");
      setIsLoading(false);
    }
  };

  return { openChat, isLoading };
};

export default useOpenChat;

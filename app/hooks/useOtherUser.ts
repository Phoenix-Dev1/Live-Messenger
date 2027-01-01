import { useCurrentUser } from "@/app/context/CurrentUserContext";
import { PublicUser } from "@/app/types";

const useOtherUser = (conversation: {
  users: PublicUser[];
}): PublicUser | undefined => {
  const currentUser = useCurrentUser();

  return conversation.users.find((user) => user.id !== currentUser.id);
};

export default useOtherUser;

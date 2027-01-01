import { useSession } from "next-auth/react";
import { Members } from "pusher-js";

import { PRESENCE_CHANNEL } from "@/app/libs/channels";

import useActiveList from "./useActiveList";
import useChannel from "./useChannel";

/** Tracks who is online. Joins only once the user has signed in. */
const useActiveChannel = () => {
  const { status } = useSession();
  const { set, add, remove } = useActiveList();

  useChannel(status === "authenticated" ? PRESENCE_CHANNEL : null, {
    "pusher:subscription_succeeded": (members: Members) => {
      const ids: string[] = [];
      members.each((member: { id: string }) => ids.push(member.id));
      set(ids);
    },
    "pusher:member_added": (member: { id: string }) => add(member.id),
    "pusher:member_removed": (member: { id: string }) => remove(member.id),
  });
};

export default useActiveChannel;

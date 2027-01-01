import { useEffect, useRef } from "react";

import { getPusherClient } from "@/app/libs/pusher-client";

type Handlers = Record<string, (data: any) => void>;

/**
 * Listens to a Pusher channel for as long as `name` stays the same.
 * Handlers can change on every render without dropping the subscription,
 * because resubscribing loses any event sent in between.
 * "pusher:subscription_succeeded" also fires after each reconnect.
 */
const useChannel = (name: string | null, handlers: Handlers) => {
  const latest = useRef(handlers);

  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    if (!name) return;

    const pusher = getPusherClient();
    const channel = pusher.subscribe(name);
    const listener = (event: string, data: unknown) =>
      latest.current[event]?.(data);

    channel.bind_global(listener);

    return () => {
      channel.unbind_global(listener);
      pusher.unsubscribe(name);
    };
  }, [name]);
};

export default useChannel;

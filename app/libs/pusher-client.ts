import PusherClient from "pusher-js";

// Optional: points the app at a local Pusher-compatible server for testing.
const host = process.env.NEXT_PUBLIC_PUSHER_HOST;
const port = Number(process.env.NEXT_PUBLIC_PUSHER_PORT || "6001");

let client: PusherClient | undefined;

/** One connection per browser tab, opened the first time it's needed. */
export const getPusherClient = () => {
  client ??= new PusherClient(process.env.NEXT_PUBLIC_PUSHER_APP_KEY!, {
    channelAuthorization: {
      endpoint: "/api/pusher/auth",
      transport: "ajax",
    },
    cluster: "eu",
    ...(host && {
      wsHost: host,
      wsPort: port,
      forceTLS: false,
      enabledTransports: ["ws" as const],
    }),
  });

  return client;
};

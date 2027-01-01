import PusherServer from "pusher";

// Optional: points the app at a local Pusher-compatible server for testing.
const host = process.env.NEXT_PUBLIC_PUSHER_HOST;
const port = process.env.NEXT_PUBLIC_PUSHER_PORT || "6001";

export const pusherServer = new PusherServer({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_APP_KEY!,
  secret: process.env.PUSHER_SECRET!,
  ...(host ? { host, port, useTLS: false } : { cluster: "eu", useTLS: true }),
});

/** Pusher accepts up to 100 channels per call. */
const MAX_CHANNELS = 100;

/**
 * Sends a live event. By the time it runs the change is already saved, so a
 * failed delivery is logged and never fails the request.
 * Always await it: serverless functions stop as soon as the response is sent.
 */
export const notify = async (
  channels: string | string[],
  event: string,
  data: unknown
) => {
  const list = Array.isArray(channels) ? channels : [channels];
  const batches: string[][] = [];
  for (let i = 0; i < list.length; i += MAX_CHANNELS) {
    batches.push(list.slice(i, i + MAX_CHANNELS));
  }

  try {
    await Promise.all(
      batches.map((batch) => pusherServer.trigger(batch, event, data))
    );
  } catch (error) {
    console.error(`Live event "${event}" was not delivered`, error);
  }
};

import { NextResponse } from "next/server";

import getConversationById from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler } from "@/app/libs/api";
import { parseChannel } from "@/app/libs/channels";
import { pusherServer } from "@/app/libs/pusher-server";

const SOCKET_ID = /^\d+\.\d+$/;

/** Decides who may listen to a live channel. */
export const POST = handler("PUSHER_AUTH", async (request: Request) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return fail("Unauthorized", 401);

  const form = new URLSearchParams(await request.text());
  const socketId = form.get("socket_id") ?? "";
  const channelName = form.get("channel_name") ?? "";
  const channel = parseChannel(channelName);

  if (!SOCKET_ID.test(socketId) || !channel) return fail("Invalid data", 400);

  if (channel.type === "presence") {
    return NextResponse.json(
      pusherServer.authorizeChannel(socketId, channelName, {
        user_id: currentUser.id,
      })
    );
  }

  const allowed =
    channel.type === "user"
      ? channel.id === currentUser.id
      : Boolean(await getConversationById(channel.id));

  return allowed
    ? NextResponse.json(pusherServer.authorizeChannel(socketId, channelName))
    : fail("Forbidden", 403);
});

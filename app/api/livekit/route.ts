import { AccessToken } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";

import getConversationById from "@/app/actions/getConversationById";
import getCurrentUser from "@/app/actions/getCurrentUser";
import { fail, handler } from "@/app/libs/api";

export const GET = handler("LIVEKIT_TOKEN", async (request: NextRequest) => {
  const currentUser = await getCurrentUser();
  if (!currentUser) return fail("Unauthorized", 401);

  const conversation = await getConversationById(
    request.nextUrl.searchParams.get("room")
  );
  if (!conversation) return fail("Not found", 404);

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;

  if (!apiKey || !apiSecret || !process.env.NEXT_PUBLIC_LIVEKIT_URL) {
    return fail("Video calls aren't set up", 503);
  }

  // LiveKit drops the first connection when two share an identity, so make it
  // unique per tab. Two people can also have the same name.
  const token = new AccessToken(apiKey, apiSecret, {
    identity: `${currentUser.id}-${crypto.randomUUID().slice(0, 8)}`,
    name: currentUser.name || "User",
  });

  token.addGrant({
    room: conversation.id,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
  });

  return NextResponse.json({ token: await token.toJwt() });
});

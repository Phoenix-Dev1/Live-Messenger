"use client";

import { useEffect, useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "react-hot-toast";
import { HiOutlineVideoCamera } from "react-icons/hi2";

import Button from "./Button";

interface MediaRoomProps {
  chatId: string;
}

const logCall = (conversationId: string, call: object) =>
  axios.post("/api/messages", { conversationId, call }).catch(() => {});

const MediaRoom = ({ chatId }: MediaRoomProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [isJoined, setIsJoined] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setError("");

    axios
      .get("/api/livekit", { params: { room: chatId } })
      .then(({ data }) => isCurrent && setToken(data.token))
      .catch((e) => {
        if (!isCurrent) return;
        setError(
          e.response?.status === 503
            ? "Video calls aren't available right now."
            : "Couldn't connect to the call."
        );
      });

    return () => {
      isCurrent = false;
    };
  }, [chatId, attempt]);

  const handleJoin = async () => {
    try {
      if (!navigator.mediaDevices) throw new Error("No media devices");

      // Asks for permission only. Release the camera so the call can open it.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: { facingMode: "user" },
      });
      stream.getTracks().forEach((track) => track.stop());
      setIsJoined(true);
    } catch (e) {
      const isDenied = e instanceof DOMException && e.name === "NotAllowedError";
      toast.error(
        isDenied
          ? "Camera and microphone access is blocked. Allow it in your browser's site settings, then try again."
          : "Couldn't open your camera or microphone. Check that no other app is using them.",
        { duration: 7000 }
      );
    }
  };

  useEffect(() => {
    if (!isConnected) return;

    const startTime = Date.now();
    logCall(chatId, { type: "joined" });

    return () => {
      const seconds = Math.floor((Date.now() - startTime) / 1000);
      if (seconds >= 1) logCall(chatId, { type: "left", seconds });
    };
  }, [isConnected, chatId]);

  if (error) {
    return (
      <div className="flex flex-col flex-1 justify-center items-center gap-4 h-full min-h-[400px]">
        <p className="text-lg font-semibold">{error}</p>
        <div className="flex gap-3">
          <Button secondary onClick={() => router.replace(pathname)}>
            Back to chat
          </Button>
          <Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex flex-col flex-1 justify-center items-center h-full min-h-[400px]">
        <span className="w-10 h-10 rounded-full border-4 border-line border-t-accent animate-spin" />
        <p role="status" className="text-dim mt-4">
          Connecting...
        </p>
      </div>
    );
  }

  if (!isJoined) {
    return (
      <div className="flex flex-col flex-1 justify-center items-center gap-2 px-6 text-center">
        <div className="w-24 h-24 mb-4 rounded-[32px] bg-selected text-accent grid place-items-center">
          <HiOutlineVideoCamera size={44} />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">Ready to join?</h2>
        <p className="text-dim mb-6">
          Your browser will ask to use your camera and microphone.
        </p>
        <Button onClick={handleJoin} className="min-w-[200px]">
          Join call
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-hidden relative bg-black flex flex-col h-full w-full">
      <LiveKitRoom
        data-lk-theme="default"
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
        token={token}
        connect
        video
        audio
        onConnected={() => setIsConnected(true)}
        onError={() => toast.error("There was a problem with the video call")}
        onDisconnected={() => router.replace(pathname)}
        onMediaDeviceFailure={() =>
          toast.error("Your camera or microphone stopped working")
        }
        options={{ publishDefaults: { videoCodec: "h264" } }}
        className="h-full w-full flex flex-col"
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  );
};

export default MediaRoom;

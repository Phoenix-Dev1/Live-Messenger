"use client";

import { useEffect, useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { usePathname, useRouter } from "next/navigation";
import { BeatLoader } from "react-spinners";
import axios from "axios";
import { toast } from "react-hot-toast";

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
        <p className="text-sm text-neutral-500 font-medium">{error}</p>
        <div className="flex gap-6 text-sm font-semibold text-sky-600">
          <button type="button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
          <button type="button" onClick={() => router.replace(pathname)}>
            Back to chat
          </button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex flex-col flex-1 justify-center items-center h-full min-h-[400px]">
        <BeatLoader color="#3b82f6" />
        <p className="text-sm text-neutral-500 mt-4 font-medium">
          Connecting...
        </p>
      </div>
    );
  }

  if (!isJoined) {
    return (
      <div className="flex flex-col flex-1 justify-center items-center h-full bg-neutral-900 min-h-[400px]">
        <div className="bg-white/5 p-8 rounded-3xl backdrop-blur-xl border border-white/10 flex flex-col items-center">
          <div className="w-16 h-16 bg-sky-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-sky-500/20">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">Ready to join?</h2>
          <p className="text-neutral-400 text-sm mb-8">Your camera and mic will be requested.</p>
          <button
            type="button"
            onClick={handleJoin}
            className="px-10 py-3.5 bg-sky-500 text-white rounded-2xl font-bold hover:bg-sky-600 transition-all active:scale-95 shadow-xl shadow-sky-500/20"
          >
            Join Call
          </button>
        </div>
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

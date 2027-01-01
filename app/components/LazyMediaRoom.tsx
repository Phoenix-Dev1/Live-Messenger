"use client";

import dynamic from "next/dynamic";

/** The video library is larger than the rest of the chat, so load it on demand. */
const LazyMediaRoom = dynamic(() => import("./MediaRoom"), { ssr: false });

export default LazyMediaRoom;

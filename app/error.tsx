"use client";

import { useEffect } from "react";

import Button from "./components/Button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="h-full flex flex-col items-center justify-center gap-5 px-4 text-center">
      <p className="text-2xl font-bold">Something went wrong</p>
      <p className="text-sm text-dim">
        Your messages are safe. Check your connection and try again.
      </p>
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}

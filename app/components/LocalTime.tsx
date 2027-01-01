"use client";

import { useSyncExternalStore } from "react";
import { format } from "date-fns";

const subscribe = () => () => {};

/**
 * The server doesn't know the visitor's time zone, so the time is filled in by
 * the browser. Rendering it on the server made React discard the whole page.
 */
const LocalTime = ({
  date,
  pattern = "p",
}: {
  date: Date | string;
  pattern?: string;
}) => {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const value = new Date(date);

  return (
    <time dateTime={value.toISOString()}>
      {inBrowser ? format(value, pattern) : "\u00a0"}
    </time>
  );
};

export default LocalTime;

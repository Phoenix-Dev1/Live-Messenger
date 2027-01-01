"use client";

import { format, isThisWeek, isToday, isYesterday } from "date-fns";

import useInBrowser from "@/app/hooks/useInBrowser";

interface LocalTimeProps {
  date: Date | string;
  /** time: 14:32. short: time today, otherwise the day. day: Today, Yesterday, date. */
  style?: "time" | "short" | "day";
}

const text = (date: Date, style: LocalTimeProps["style"]) => {
  if (style === "day") {
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "EEEE, d MMMM yyyy");
  }
  if (style === "short" && !isToday(date)) {
    return format(date, isThisWeek(date) ? "EEE" : "d MMM");
  }
  return format(date, "HH:mm");
};

/**
 * The server doesn't know the visitor's time zone, so the time is filled in by
 * the browser. Rendering it on the server made React discard the whole page.
 */
const LocalTime = ({ date, style = "time" }: LocalTimeProps) => {
  const inBrowser = useInBrowser();
  const value = new Date(date);

  return (
    <time dateTime={value.toISOString()}>
      {inBrowser ? text(value, style) : "\u00a0"}
    </time>
  );
};

export default LocalTime;

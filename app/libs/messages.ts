import { isSameDay as sameDay } from "date-fns";

import { FullMessageType } from "@/app/types";

const time = (message: FullMessageType) =>
  new Date(message.createdAt).getTime();

const byAge = (a: FullMessageType, b: FullMessageType) =>
  time(a) - time(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Saved messages by server time, then the ones still on their way, as typed. */
const arrange = (messages: FullMessageType[]) => [
  ...messages.filter((m) => !m.status).sort(byAge),
  ...messages.filter((m) => m.status),
];

/** Adds messages, replacing older copies and matching "sending" placeholders. */
export const mergeMessages = (
  current: FullMessageType[],
  incoming: FullMessageType[]
) => {
  const ids = new Set(incoming.map((m) => m.id));
  const temporaryIds = new Set(
    incoming.map((m) => m.temporaryId).filter(Boolean)
  );
  // Keep the temporary id: it is the React key, so the bubble doesn't remount.
  const known = new Map(current.map((m) => [m.id, m.temporaryId]));

  return arrange([
    ...current.filter(
      (m) => !ids.has(m.id) && !(m.status && temporaryIds.has(m.temporaryId))
    ),
    ...incoming.map((m) => ({
      ...m,
      temporaryId: m.temporaryId ?? known.get(m.id),
    })),
  ]);
};

/**
 * Brings the chat in line with the newest page from the server.
 * `knownIds` are the messages held when the request started: of those, anything
 * the page should contain but doesn't has been deleted. Messages that arrived
 * while the request was running are kept.
 */
export const syncLatestPage = (
  current: FullMessageType[],
  page: { messages: FullMessageType[]; hasMore: boolean },
  knownIds: Set<string>
) => {
  const pageIds = new Set(page.messages.map((m) => m.id));
  const overlaps = current.some((m) => pageIds.has(m.id));
  const oldest = page.messages[0];

  const kept = current.filter((m) => {
    if (m.status || pageIds.has(m.id) || !knownIds.has(m.id)) return true;
    // Older than this page: keep it unless messages in between are missing.
    return page.hasMore && overlaps && !!oldest && byAge(m, oldest) < 0;
  });

  return {
    messages: mergeMessages(kept, page.messages),
    /** False when earlier pages were kept, so the caller's own flag still holds. */
    replacesHistory: !page.hasMore || !overlaps,
  };
};

type Maybe = FullMessageType | undefined;

export const isSameDay = (a: Maybe, b: Maybe) =>
  !!a && !!b && sameDay(new Date(a.createdAt), new Date(b.createdAt));

const GROUP_GAP = 5 * 60 * 1000;

/** Messages a person sent shortly after each other are shown as one group. */
export const isSameGroup = (a: Maybe, b: Maybe) =>
  !!a &&
  !!b &&
  a.senderId === b.senderId &&
  !a.isSystem &&
  !b.isSystem &&
  time(b) - time(a) < GROUP_GAP;

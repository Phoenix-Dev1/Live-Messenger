import { describe, expect, it } from "vitest";

import { applyUpdate } from "@/app/libs/conversations";
import { mergeMessages, syncLatestPage } from "@/app/libs/messages";
import { FullConversationType, FullMessageType } from "@/app/types";

const msg = (id: string, minute: number, extra: object = {}) =>
  ({
    id,
    body: id,
    createdAt: new Date(2026, 0, 1, 10, minute).toISOString(),
    conversationId: "c",
    seen: [],
    ...extra,
  }) as unknown as FullMessageType;

const ids = (messages: FullMessageType[]) => messages.map((m) => m.id);
const all = (messages: FullMessageType[]) => new Set(ids(messages));

describe("mergeMessages", () => {
  it("replaces the placeholder when the saved message arrives, and keeps its key", () => {
    const sending = msg("temp-1", 5, { temporaryId: "temp-1", status: "sending" });
    const once = mergeMessages([sending], [msg("a", 5, { temporaryId: "temp-1" })]);
    const twice = mergeMessages(once, [msg("a", 5)]);
    expect(ids(twice)).toEqual(["a"]);
    expect(twice[0].temporaryId).toBe("temp-1");
    expect(twice[0].status).toBeUndefined();
  });

  it("orders by server time, with unsent messages last", () => {
    const sending = msg("temp-1", 0, { temporaryId: "temp-1", status: "sending" });
    expect(ids(mergeMessages([sending, msg("b", 2)], [msg("a", 1)]))).toEqual([
      "a",
      "b",
      "temp-1",
    ]);
  });
});

describe("syncLatestPage", () => {
  it("adds missed messages and drops deleted ones", () => {
    const current = [msg("a", 1), msg("b", 2)];
    const page = { messages: [msg("a", 1), msg("c", 3)], hasMore: false };
    expect(ids(syncLatestPage(current, page, all(current)).messages)).toEqual(["a", "c"]);
  });

  it("keeps a message that arrived while the page was loading", () => {
    const current = [msg("a", 1), msg("new", 4)];
    const page = { messages: [msg("a", 1)], hasMore: false };
    expect(ids(syncLatestPage(current, page, new Set(["a"])).messages)).toEqual(["a", "new"]);
  });

  it("keeps earlier pages when the new page connects to them", () => {
    const current = [msg("a", 1), msg("b", 2)];
    const result = syncLatestPage(
      current,
      { messages: [msg("b", 2), msg("c", 3)], hasMore: true },
      all(current)
    );
    expect(ids(result.messages)).toEqual(["a", "b", "c"]);
    expect(result.replacesHistory).toBe(false);
  });

  it("drops old history when there is a gap after a long time offline", () => {
    const current = [msg("a", 1)];
    const result = syncLatestPage(
      current,
      { messages: [msg("y", 8), msg("z", 9)], hasMore: true },
      all(current)
    );
    expect(ids(result.messages)).toEqual(["y", "z"]);
    expect(result.replacesHistory).toBe(true);
  });
});

describe("applyUpdate", () => {
  const chat = (id: string, message: FullMessageType) =>
    ({ id, lastMessageAt: message.createdAt, messages: [message] }) as FullConversationType;
  const items = [chat("1", msg("a", 5)), chat("2", msg("b", 3))];

  it("moves the chat with a new message to the top", () => {
    const message = msg("c", 6);
    const result = applyUpdate(items, { id: "2", message, lastMessageAt: message.createdAt });
    expect(result.map((item) => item.id)).toEqual(["2", "1"]);
    expect(result[0].messages[0].id).toBe("c");
  });

  it("ignores an older message that arrives late", () => {
    expect(applyUpdate(items, { id: "1", message: msg("old", 1) })[0].messages[0].id).toBe("a");
  });

  it("shows the previous message when the last one is deleted", () => {
    const update = { id: "1", message: msg("prev", 2), deletedId: "a" };
    expect(applyUpdate(items, update)[0].messages[0].id).toBe("prev");
  });
});

import { describe, expect, it } from "vitest";
import { buildChatHistory, CHAT_LIMITS, readChatStream, safeRedirectPath, type ChatTurn } from "@/lib/onyx";

const streamOf = (...chunks: string[]) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      const enc = new TextEncoder();
      chunks.forEach((c) => controller.enqueue(enc.encode(c)));
      controller.close();
    },
  });

const delta = (text: string) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n`;

describe("buildChatHistory", () => {
  it("keeps a short conversation unchanged and in order", () => {
    const turns: ChatTurn[] = [
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
      { role: "user", content: "வணக்கம்" },
    ];
    expect(buildChatHistory(turns)).toEqual(turns);
  });

  it("drops leading assistant turns so history starts with the user", () => {
    const out = buildChatHistory([
      { role: "assistant", content: "greeting" },
      { role: "user", content: "question" },
    ]);
    expect(out).toEqual([{ role: "user", content: "question" }]);
  });

  it("keeps only the newest turns within the message-count limit", () => {
    const turns: ChatTurn[] = Array.from({ length: 101 }, (_, i) => ({
      role: i % 2 === 0 ? "user" : "assistant",
      content: `m${i}`,
    }));
    const out = buildChatHistory(turns);
    expect(out.length).toBeLessThanOrEqual(CHAT_LIMITS.maxMessages);
    expect(out[out.length - 1].content).toBe("m100");
    expect(out[0].role).toBe("user");
  });

  it("respects the total and per-message character limits", () => {
    const long = "x".repeat(9000);
    const turns: ChatTurn[] = [
      { role: "user", content: "a" },
      { role: "assistant", content: long },
      { role: "user", content: "b" },
      { role: "assistant", content: long },
      { role: "user", content: "c" },
      { role: "assistant", content: long },
      { role: "user", content: "latest" },
    ];
    const out = buildChatHistory(turns);
    const total = out.reduce((n, t) => n + t.content.length, 0);
    expect(total).toBeLessThanOrEqual(CHAT_LIMITS.maxTotalChars);
    out.forEach((t) => expect(t.content.length).toBeLessThanOrEqual(CHAT_LIMITS.maxMessageChars));
    expect(out[out.length - 1].content).toBe("latest");
    expect(out[0].role).toBe("user");
  });

  it("skips empty turns", () => {
    expect(buildChatHistory([{ role: "user", content: "  " }, { role: "user", content: "ok" }])).toEqual([
      { role: "user", content: "ok" },
    ]);
  });
});

describe("safeRedirectPath", () => {
  it("allows internal paths", () => {
    expect(safeRedirectPath("/chat")).toBe("/chat");
    expect(safeRedirectPath("/college?tab=fees")).toBe("/college?tab=fees");
  });

  it.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "/auth", "/auth?redirect=/x"])(
    "rejects %s",
    (value) => {
      expect(safeRedirectPath(value)).toBe("/chat");
    },
  );
});

describe("readChatStream", () => {
  it("emits deltas in order and stops at [DONE]", async () => {
    const got: string[] = [];
    const n = await readChatStream(streamOf(delta("Hel"), delta("lo"), "data: [DONE]\n", delta("ignored")), (t) => got.push(t));
    expect(got.join("")).toBe("Hello");
    expect(n).toBe(5);
  });

  it("handles frames split across network chunks, CRLF and comments", async () => {
    const frame = delta("வணக்கம்").replace("\n", "\r\n");
    const mid = Math.floor(frame.length / 2);
    const got: string[] = [];
    await readChatStream(streamOf(": keep-alive\n", frame.slice(0, mid), frame.slice(mid), "data: [DONE]\n"), (t) => got.push(t));
    expect(got.join("")).toBe("வணக்கம்");
  });

  it("handles a multi-byte character split across chunks", async () => {
    const bytes = new TextEncoder().encode(delta("தமிழ்"));
    const cut = bytes.indexOf(0xe0) + 1; // split inside the first Tamil code point
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes.slice(0, cut));
        c.enqueue(bytes.slice(cut));
        c.close();
      },
    });
    const got: string[] = [];
    await readChatStream(body, (t) => got.push(t));
    expect(got.join("")).toBe("தமிழ்");
  });

  it("skips malformed frames and parses a final frame without a trailing newline", async () => {
    const got: string[] = [];
    await readChatStream(streamOf("data: {not json}\n", delta("a"), delta("b").trimEnd()), (t) => got.push(t));
    expect(got.join("")).toBe("ab");
  });
});

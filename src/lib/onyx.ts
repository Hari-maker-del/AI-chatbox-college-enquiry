/**
 * Pure helpers for the ONYX assistant. Kept free of React and Supabase so
 * they can be unit tested directly.
 */

export type ChatRole = "user" | "assistant";
export type ChatTurn = { role: ChatRole; content: string };

/**
 * Limits enforced by the `chat` Edge Function. Keep these in sync with
 * supabase/functions/chat/index.ts — the server remains the authority.
 */
export const CHAT_LIMITS = {
  maxMessages: 40,
  maxMessageChars: 4000,
  maxTotalChars: 20000,
} as const;

/**
 * Builds the request history sent to the Edge Function.
 *
 * Keeps the most recent turns that fit inside the server limits, so long
 * conversations keep working instead of being rejected with HTTP 400.
 * Oversized individual messages (e.g. long assistant answers) are truncated,
 * and the history always starts with a user turn.
 */
export function buildChatHistory(turns: ChatTurn[], limits = CHAT_LIMITS): ChatTurn[] {
  const kept: ChatTurn[] = [];
  let total = 0;

  for (let i = turns.length - 1; i >= 0; i--) {
    const turn = turns[i];
    const content =
      turn.content.length > limits.maxMessageChars
        ? turn.content.slice(0, limits.maxMessageChars)
        : turn.content;
    if (!content.trim()) continue;
    if (kept.length >= limits.maxMessages) break;
    if (total + content.length > limits.maxTotalChars) break;
    kept.unshift({ role: turn.role, content });
    total += content.length;
  }

  while (kept.length > 0 && kept[0].role !== "user") kept.shift();
  return kept;
}

/**
 * Returns a same-origin path that is safe to navigate to after sign-in.
 * Rejects absolute URLs and protocol-relative paths (open-redirect defence).
 */
export function safeRedirectPath(raw: string | null | undefined, fallback = "/chat"): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  if ([...raw].some((ch) => ch.charCodeAt(0) < 0x20)) return fallback;
  if (raw === "/auth" || raw.startsWith("/auth?")) return fallback;
  return raw;
}

/**
 * Parses an OpenAI-compatible server-sent-event stream and calls `onDelta`
 * for every text chunk. Returns the number of characters received.
 */
export async function readChatStream(
  body: ReadableStream<Uint8Array>,
  onDelta: (text: string) => void,
): Promise<number> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let received = 0;
  let done = false;

  const handleLine = (rawLine: string): "continue" | "done" | "incomplete" => {
    const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
    if (!line.startsWith("data:")) return "continue";
    const payload = line.slice(5).trim();
    if (!payload) return "continue";
    if (payload === "[DONE]") return "done";
    try {
      const parsed = JSON.parse(payload);
      const content = parsed?.choices?.[0]?.delta?.content;
      if (typeof content === "string" && content) {
        received += content.length;
        onDelta(content);
      }
      return "continue";
    } catch {
      return "incomplete";
    }
  };

  while (!done) {
    const { done: streamEnded, value } = await reader.read();
    if (streamEnded) break;
    buffer += decoder.decode(value, { stream: true });

    let newline: number;
    while ((newline = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newline);
      buffer = buffer.slice(newline + 1);
      const result = handleLine(line);
      if (result === "done") {
        done = true;
        break;
      }
      // A JSON payload that fails to parse on a complete line is malformed;
      // skip it rather than stalling the stream.
    }
  }

  if (done) {
    await reader.cancel().catch(() => undefined);
  } else {
    buffer += decoder.decode();
    for (const line of buffer.split("\n")) {
      if (handleLine(line) === "done") break;
    }
  }

  return received;
}

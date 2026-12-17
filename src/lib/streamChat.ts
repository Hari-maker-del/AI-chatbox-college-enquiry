import { supabase } from "@/integrations/supabase/client";
import { readChatStream, type ChatTurn } from "@/lib/onyx";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

export class ChatRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ChatRequestError";
  }
}

async function serverMessage(resp: Response): Promise<string | null> {
  try {
    const data = await resp.json();
    return typeof data?.error === "string" ? data.error : null;
  } catch {
    return null;
  }
}

/**
 * Streams an assistant reply from the authenticated `chat` Edge Function.
 * Resolves with the full reply text. Throws ChatRequestError on failure,
 * or a DOMException named "AbortError" if `signal` is aborted.
 */
export async function streamChat({
  messages,
  onDelta,
  signal,
}: {
  messages: ChatTurn[];
  onDelta: (deltaText: string) => void;
  signal?: AbortSignal;
}): Promise<string> {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw new ChatRequestError("Unable to verify your sign-in session.");
  if (!session?.access_token) throw new ChatRequestError("Please sign in to use ONYX.", 401);

  let resp: Response;
  try {
    resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ messages }),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ChatRequestError("Can't reach ONYX right now. Check your connection and try again.");
  }

  if (!resp.ok) {
    const detail = await serverMessage(resp);
    switch (resp.status) {
      case 401:
      case 403:
        throw new ChatRequestError("Your session has expired. Please sign in again.", resp.status);
      case 429:
        throw new ChatRequestError("Too many requests. Please wait a moment and try again.", 429);
      case 402:
        throw new ChatRequestError("The AI service is out of credits. Add credits to the AI gateway to continue.", 402);
      case 400:
        throw new ChatRequestError(detail ?? "ONYX couldn't process that message.", 400);
      default:
        throw new ChatRequestError(detail ?? "ONYX is temporarily unavailable. Please try again.", resp.status);
    }
  }

  if (!resp.body) throw new ChatRequestError("ONYX returned an empty response. Please try again.");

  let reply = "";
  await readChatStream(resp.body, (chunk) => {
    reply += chunk;
    onDelta(chunk);
  });

  if (!reply.trim()) throw new ChatRequestError("ONYX returned an empty response. Please try again.");
  return reply;
}

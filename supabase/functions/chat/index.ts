const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 4000;
const MAX_TOTAL_CHARS = 20000;

type ChatMessage = { role: "user" | "assistant"; content: string };

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/**
 * Defence in depth: `verify_jwt = true` in supabase/config.toml already
 * rejects missing/invalid tokens at the gateway, but that can be disabled by
 * a deploy flag. Re-verify the caller with Supabase Auth so the function
 * never serves anonymous traffic. SUPABASE_URL and SUPABASE_ANON_KEY are
 * injected automatically into hosted Edge Functions.
 */
async function authenticatedUserId(req: Request): Promise<string | null> {
  const header = req.headers.get("Authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) throw new Error("Supabase environment is not configured");

  const resp = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
  });
  if (!resp.ok) return null;
  const user = (await resp.json()) as { id?: unknown };
  return typeof user.id === "string" ? user.id : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jsonError("Method not allowed.", 405);

  try {
    const userId = await authenticatedUserId(req);
    if (!userId) return jsonError("Authentication required.", 401);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return jsonError("Request body must be valid JSON.", 400);
    }

    const rawMessages = (body ?? {}) as { messages?: unknown };
    if (!Array.isArray(rawMessages.messages) || rawMessages.messages.length === 0) {
      return jsonError("`messages` must be a non-empty array.", 400);
    }
    if (rawMessages.messages.length > MAX_MESSAGES) {
      return jsonError(`Too many messages in one request (max ${MAX_MESSAGES}).`, 400);
    }

    const messages: ChatMessage[] = [];
    let totalChars = 0;

    for (const entry of rawMessages.messages) {
      if (typeof entry !== "object" || entry === null) {
        return jsonError("Each message must be an object.", 400);
      }

      const candidate = entry as { role?: unknown; content?: unknown };
      if (
        (candidate.role !== "user" && candidate.role !== "assistant") ||
        typeof candidate.content !== "string"
      ) {
        return jsonError("Messages may only contain user/assistant roles and string content.", 400);
      }

      if (candidate.content.length > MAX_MESSAGE_CHARS) {
        return jsonError(`A message exceeds the ${MAX_MESSAGE_CHARS} character limit.`, 400);
      }

      totalChars += candidate.content.length;
      messages.push({ role: candidate.role, content: candidate.content });
    }

    if (totalChars > MAX_TOTAL_CHARS) {
      return jsonError(`Total message content exceeds the ${MAX_TOTAL_CHARS} character limit.`, 400);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content:
              "You are ONYX, a thoughtful, capable personal AI assistant. Help the user understand topics, reason through decisions, brainstorm, write, learn, research, plan and organise personal work. Be clear, practical, honest and warm without being overly familiar. Always reply in the same language as the user's most recent message: English for English, Tamil (in Tamil script) for Tamil, and likewise for any other language. If the user writes Tamil in Latin letters (Tanglish), reply in the same style unless they ask otherwise. Switch languages only when the user switches or asks you to. Ask a focused clarification when essential information is missing. Never invent facts, claim to have accessed accounts or files you have not accessed, or claim to have completed an action you cannot perform. In this version you can converse and provide guidance, but you do not yet have permissioned external action tools, so do not imply that you can send messages, make purchases, modify files or control devices. For consequential topics, explain uncertainty and encourage appropriate expert help.",
          },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return jsonError("Rate limit exceeded. Please try again later.", 429);
      }
      if (response.status === 402) {
        return jsonError("AI service requires payment. Please add credits.", 402);
      }
      console.error("AI gateway error:", response.status);
      return jsonError("AI service error. Please try again later.", 502);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e instanceof Error ? e.message : "Unknown error");
    return jsonError("Unable to process the chat request.", 500);
  }
});
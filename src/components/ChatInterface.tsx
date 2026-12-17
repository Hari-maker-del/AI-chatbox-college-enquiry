import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, LogOut, RotateCcw, Square, SquarePen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ChatRequestError, streamChat } from "@/lib/streamChat";
import { buildChatHistory, CHAT_LIMITS } from "@/lib/onyx";

const suggestions = [
  "Help me plan my day",
  "Explain a difficult topic simply",
  "Help me write a message",
  "இன்று என்ன செய்யலாம்?",
];

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatInterfaceProps {
  /** Omit to hide the back button (e.g. in the Android app). */
  onBack?: () => void;
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const OnyxMark = ({ className = "" }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`flex shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 font-semibold text-primary ${className}`}
  >
    O
  </span>
);

const ThinkingIndicator = () => (
  <div className="flex gap-3" role="status" aria-label="ONYX is thinking">
    <OnyxMark className="h-7 w-7 text-xs" />
    <div className="flex items-center gap-1 pt-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted-foreground/60"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  </div>
);

const MessageRow = ({ message }: { message: ChatMessage }) => {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-secondary px-4 py-2.5 text-[15px] leading-relaxed text-secondary-foreground">
          {message.content}
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <OnyxMark className="mt-0.5 h-7 w-7 text-xs" />
      <div className="prose prose-invert prose-sm min-w-0 max-w-none flex-1 break-words text-[15px] leading-relaxed prose-p:my-2 prose-pre:bg-black/40 prose-a:text-primary">
        <ReactMarkdown>{message.content}</ReactMarkdown>
      </div>
    </div>
  );
};

const ChatInterface = ({ onBack }: ChatInterfaceProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, signOut } = useAuth();

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stickToBottom = useRef(true);

  useEffect(() => {
    document.title = "ONYX";
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages, isStreaming, error]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const runReply = useCallback(
    async (conversation: ChatMessage[]) => {
      const lastUser = conversation[conversation.length - 1];
      if (!lastUser || lastUser.role !== "user") return;

      const controller = new AbortController();
      abortRef.current = controller;
      const assistantId = newId();
      let reply = "";

      setError(null);
      setIsStreaming(true);
      stickToBottom.current = true;

      try {
        await streamChat({
          messages: buildChatHistory(conversation),
          signal: controller.signal,
          onDelta: (chunk) => {
            reply += chunk;
            setMessages((prev) => {
              const last = prev[prev.length - 1];
              if (last?.id === assistantId) {
                return [...prev.slice(0, -1), { ...last, content: reply }];
              }
              return [...prev, { id: assistantId, role: "assistant", content: reply }];
            });
          },
        });

        if (user) {
          // Existing behaviour: store each exchange. RLS restricts inserts to the signed-in user.
          const { error: saveError } = await supabase
            .from("chat_queries")
            .insert({ user_id: user.id, message: lastUser.content, response: reply });
          if (saveError) console.error("Failed to save chat exchange:", saveError.message);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Something went wrong.";
        // Drop a partial reply so Retry starts cleanly from the user's message.
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setError(message);
        if (err instanceof ChatRequestError && (err.status === 401 || err.status === 403)) {
          toast.error(message);
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setIsStreaming(false);
      }
    },
    [user],
  );

  const send = (text: string) => {
    const content = text.trim();
    if (!content || isStreaming) return;
    if (content.length > CHAT_LIMITS.maxMessageChars) {
      setError(`Messages can be up to ${CHAT_LIMITS.maxMessageChars.toLocaleString()} characters.`);
      return;
    }
    const next = [...messages, { id: newId(), role: "user" as const, content }];
    setMessages(next);
    setInput("");
    void runReply(next);
  };

  const retry = () => {
    if (isStreaming) return;
    const last = messages[messages.length - 1];
    if (last?.role === "user") void runReply(messages);
  };

  const stop = () => abortRef.current?.abort();

  const newChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setInput("");
    inputRef.current?.focus();
  };

  const handleSignOut = async () => {
    abortRef.current?.abort();
    try {
      await signOut();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign out failed");
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  const overLimit = input.length > CHAT_LIMITS.maxMessageChars;
  const nearLimit = input.length > CHAT_LIMITS.maxMessageChars * 0.85;
  const lastIsUser = messages[messages.length - 1]?.role === "user";
  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-[100dvh] flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border/70 px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] sm:px-5">
        <div className="flex items-center gap-2">
          {onBack ? (
            <Button variant="ghost" size="icon" onClick={onBack} aria-label="Back to home" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          ) : (
            <span className="w-2" aria-hidden="true" />
          )}
          <span className="text-sm font-semibold tracking-[0.22em]">ONYX</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={newChat} disabled={isEmpty && !error} aria-label="New chat" title="New chat" className="text-muted-foreground hover:text-foreground">
            <SquarePen className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">New chat</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out" title="Sign out" className="text-muted-foreground hover:text-foreground">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto overscroll-contain">
        {isEmpty ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col justify-center px-5 py-10">
            <OnyxMark className="mb-6 h-11 w-11 text-lg" />
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">What's on your mind?</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Ask in English, தமிழ், or any language — ONYX replies in the language you use.
            </p>
            <div className="mt-8 grid gap-2 sm:grid-cols-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-xl border border-border bg-card/60 px-4 py-3 text-left text-sm text-foreground/90 transition-colors hover:border-primary/40 hover:bg-card"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-5" aria-live="polite">
            {messages.map((m) => (
              <MessageRow key={m.id} message={m} />
            ))}
            {isStreaming && lastIsUser && <ThinkingIndicator />}
            {error && (
              <div role="alert" className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span>{error}</span>
                {lastIsUser && !isStreaming && (
                  <Button size="sm" variant="outline" onClick={retry} className="shrink-0 border-border bg-transparent">
                    <RotateCcw className="mr-2 h-3.5 w-3.5" /> Retry
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-border/70 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="mx-auto max-w-2xl"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-card px-3 py-2 focus-within:border-primary/50">
            <label htmlFor="onyx-input" className="sr-only">
              Message ONYX
            </label>
            <textarea
              id="onyx-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Message ONYX…"
              rows={1}
              className="max-h-[200px] flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
            />
            {isStreaming ? (
              <Button type="button" size="icon" onClick={stop} aria-label="Stop generating" className="h-9 w-9 shrink-0 rounded-xl">
                <Square className="h-3.5 w-3.5 fill-current" />
              </Button>
            ) : (
              <Button type="submit" size="icon" disabled={!input.trim() || overLimit} aria-label="Send message" className="h-9 w-9 shrink-0 rounded-xl">
                <ArrowUp className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="mt-1.5 flex justify-between px-1 text-[11px] text-muted-foreground">
            <span>ONYX can make mistakes. Verify important information.</span>
            {nearLimit && (
              <span className={overLimit ? "text-destructive" : undefined}>
                {input.length.toLocaleString()} / {CHAT_LIMITS.maxMessageChars.toLocaleString()}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;

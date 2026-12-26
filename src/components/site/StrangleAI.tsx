import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, LoaderCircle, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { BOT_AVATAR_URL, BOT_NAME } from "@/lib/site";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What can Strangle do?",
  "Show me the commands",
  "How do I add the bot?",
];

export function StrangleAI() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [open, messages, loading]);

  async function sendMessage(value: string) {
    const content = value.trim();
    if (!content || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-16) }),
      });
      const data = await response.json() as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || "Something went wrong. Try again.");
      }
      setMessages((current) => [...current, { role: "assistant", content: data.answer! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reach Strangle AI. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      {open && (
        <section
          aria-label="Chat with Strangle AI"
          className="fixed bottom-24 right-4 z-50 flex h-[min(620px,calc(100dvh-8rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.6rem] border border-white/15 bg-[#080808]/95 shadow-[0_0_0_1px_rgba(255,255,255,0.035),0_0_65px_rgba(255,255,255,0.09),0_30px_100px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:bottom-28 sm:right-7"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.035] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img src={BOT_AVATAR_URL} alt="" className="size-10 rounded-xl object-cover ring-1 ring-white/20" />
                <span className="absolute -bottom-1 -right-1 size-3 rounded-full border-2 border-[#080808] bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
              </div>
              <div>
                <p className="font-semibold text-white">{BOT_NAME} AI</p>
                <p className="flex items-center gap-1.5 text-xs text-zinc-400"><Sparkles className="size-3" /> Bot help assistant</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white">
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            {messages.length === 0 ? (
              <div className="pt-4">
                <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] shadow-[0_0_35px_rgba(255,255,255,0.09)]">
                  <Bot className="size-7 text-white" />
                </div>
                <h3 className="text-center text-xl font-semibold tracking-tight text-white">Ask me anything.</h3>
                <p className="mx-auto mt-2 max-w-xs text-center text-sm leading-6 text-zinc-400">I can help you understand Strangle's features, commands, and how to get started.</p>
                <div className="mt-7 space-y-2">
                  {SUGGESTIONS.map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => void sendMessage(suggestion)} className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-left text-sm text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.07] hover:text-white">
                      {suggestion}<span className="text-zinc-500">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start gap-2"}>
                  {message.role === "assistant" && <img src={BOT_AVATAR_URL} alt="" className="mt-1 size-7 shrink-0 rounded-lg object-cover" />}
                  <div className={message.role === "user" ? "max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-3 text-sm leading-6 text-black" : "max-w-[88%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.055] px-4 py-3 text-sm leading-6 text-zinc-200"}>
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-zinc-400">
                <img src={BOT_AVATAR_URL} alt="" className="size-7 rounded-lg" />
                <span className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3"><LoaderCircle className="size-4 animate-spin" /> Thinking…</span>
              </div>
            )}
            {error && <p role="alert" className="rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs leading-5 text-zinc-300">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-white/10 bg-black/60 p-3">
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.045] p-1.5 pl-4 shadow-[inset_0_1px_10px_rgba(255,255,255,0.025)] transition focus-within:border-white/35 focus-within:shadow-[0_0_25px_rgba(255,255,255,0.07)]">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={2000}
                placeholder="Ask about Strangle…"
                aria-label="Your question"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white outline-none placeholder:text-zinc-600"
              />
              <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.18)] transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-35">
                <Send className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] tracking-wide text-zinc-600">Strangle AI can make mistakes. Check important setup details.</p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close Strangle AI chat" : "Open Strangle AI chat"}
        className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full border border-white/25 bg-white text-black shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_0_35px_rgba(255,255,255,0.28),0_12px_35px_rgba(0,0,0,0.65)] transition duration-300 hover:scale-105 hover:shadow-[0_0_50px_rgba(255,255,255,0.4)] sm:bottom-7 sm:right-7"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </>
  );
}

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUp, MessageCircle, RotateCcw, SquarePen, Volume2, VolumeX, X } from "lucide-react";

import { LogoMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { BOT_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What can Strangle do?",
  "Help me set up the bot",
  "Which protection features should I use?",
];

function cleanSpeechText(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, " Code example omitted. ")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/[>*_~]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function chooseEnglishVoice(voices: SpeechSynthesisVoice[]) {
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  const score = (voice: SpeechSynthesisVoice) => {
    const name = voice.name.toLowerCase();
    let value = voice.lang.toLowerCase() === "en-us" ? 10 : 0;
    // Prefer a warm, mature-sounding feminine voice when the device provides one.
    if (/aria|jenny|ava|samantha|michelle|natasha|susan|female/.test(name)) value += 16;
    if (/natural|neural|online|premium/.test(name)) value += 8;
    if (/microsoft/.test(name)) value += 6;
    if (/google/.test(name)) value += 5;
    if (/zira/.test(name)) value += 4;
    if (/david|mark|guy|male/.test(name)) value -= 10;
    if (/compact|espeak|default/.test(name)) value -= 8;
    return value;
  };
  return english.sort((a, b) => score(b) - score(a))[0];
}

function speakText(text: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const spokenText = cleanSpeechText(text);
  if (!spokenText) return false;

  const synthesis = window.speechSynthesis;
  synthesis.cancel();

  const speak = () => {
    const utterance = new SpeechSynthesisUtterance(spokenText);
    const preferred = chooseEnglishVoice(synthesis.getVoices());
    if (preferred) utterance.voice = preferred;
    utterance.lang = preferred?.lang || "en-US";
    utterance.rate = 0.94;
    utterance.pitch = 1.02;
    utterance.volume = 1;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    synthesis.speak(utterance);
  };

  if (synthesis.getVoices().length) speak();
  else {
    synthesis.addEventListener("voiceschanged", speak, { once: true });
    synthesis.getVoices();
  }
  return true;
}

const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s)]+)/g;
const linkClass = "font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground";

/** Renders the small set of formatting the helper uses: code, bold and links. */
function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (!part) return null;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={index} className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const markdownLink = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part);
    if (markdownLink) {
      return (
        <a key={index} href={markdownLink[2]} target="_blank" rel="noreferrer" className={linkClass}>
          {markdownLink[1]}
        </a>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={index} href={part} target="_blank" rel="noreferrer" className={cn(linkClass, "break-all")}>
          {part}
        </a>
      );
    }
    return part;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) {
      blocks.push(<p key={blocks.length}>{renderInline(paragraph.join(" "))}</p>);
      paragraph = [];
    }
    if (list) {
      const Tag = list.ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={blocks.length} className={cn("space-y-1.5 pl-5", list.ordered ? "list-decimal" : "list-disc")}>
          {list.items.map((item, index) => (
            <li key={index} className="pl-1 marker:text-subtle">
              {renderInline(item)}
            </li>
          ))}
        </Tag>,
      );
      list = null;
    }
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = /^[-*+]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    if (!line) flush();
    else if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (paragraph.length || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push((bullet?.[1] ?? numbered?.[1]) ?? "");
    } else if (heading) {
      flush();
      blocks.push(
        <p key={blocks.length} className="font-semibold text-foreground">
          {renderInline(heading[1] ?? "")}
        </p>,
      );
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return <div className="space-y-3 break-words">{blocks}</div>;
}

export function StrangleAI({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bottomRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "end" });
  }, [open, messages, loading, error]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Stop any speech when the page goes away.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setSpeakingIndex(null);
  }

  function speak(index: number, text: string) {
    if (speakText(text, () => setSpeakingIndex((current) => (current === index ? null : current)))) {
      setSpeakingIndex(index);
    }
  }

  function close() {
    stopSpeaking();
    onOpenChange(false);
    launcherRef.current?.focus();
  }

  async function ask(history: Message[]) {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-16) }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || "Something went wrong. Try again.");
      }
      const answer = data.answer;
      setMessages([...history, { role: "assistant", content: answer }]);
      if (voiceEnabled) speak(history.length, answer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't reach Strangle AI. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function sendMessage(value: string) {
    const content = value.trim();
    if (!content || loading) return;
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages(history);
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    void ask(history);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendMessage(input);
    }
  }

  function toggleVoice() {
    if (voiceEnabled) stopSpeaking();
    setVoiceEnabled((value) => !value);
  }

  function newChat() {
    stopSpeaking();
    setMessages([]);
    setError("");
    inputRef.current?.focus();
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label={`Chat with ${BOT_NAME} AI`}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
          className="fixed inset-x-3 bottom-20 z-50 flex h-[min(38rem,calc(100dvh-6.5rem))] origin-bottom-right animate-pop flex-col overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-window sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[26rem]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <LogoMark className="size-9" />
              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-semibold text-foreground">{BOT_NAME} AI</p>
                <p className="truncate text-xs text-subtle">Answers questions about the bot</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              {messages.length > 0 && (
                <Button type="button" variant="ghost" size="icon-sm" onClick={newChat} aria-label="Start a new chat" title="New chat">
                  <SquarePen />
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={toggleVoice}
                aria-pressed={voiceEnabled}
                aria-label="Read replies aloud"
                title={voiceEnabled ? "Voice replies on" : "Voice replies off"}
                className={voiceEnabled ? "bg-accent text-foreground" : ""}
              >
                {voiceEnabled ? <Volume2 /> : <VolumeX />}
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" onClick={close} aria-label="Close chat">
                <X />
              </Button>
            </div>
          </header>

          <div role="log" aria-live="polite" aria-busy={loading} className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-5">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col justify-end">
                <h2 className="text-2xl font-semibold text-foreground">What do you want to know?</h2>
                <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                  Ask about features, setup or what a command does. It only knows what's on this site.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  {SUGGESTIONS.map((suggestion, index) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => sendMessage(suggestion)}
                      style={{ animationDelay: `${index * 50}ms` }}
                      className="group flex min-h-11 animate-message items-center justify-between gap-3 rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:border-border-strong hover:bg-accent hover:text-foreground active:scale-[0.99]"
                    >
                      {suggestion}
                      <ArrowUp aria-hidden="true" className="size-4 shrink-0 rotate-45 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) =>
                message.role === "user" ? (
                  <div key={index} className="flex animate-message justify-end">
                    <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm leading-6 text-primary-foreground">
                      {message.content}
                    </p>
                  </div>
                ) : (
                  <div key={index} className="grid animate-message grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <LogoMark className="mt-0.5 size-7 rounded-md" />
                    <div className="min-w-0 text-sm leading-6 text-muted-foreground">
                      <span className="sr-only">{BOT_NAME} AI: </span>
                      <FormattedAnswer text={message.content} />
                      <button
                        type="button"
                        onClick={() => (speakingIndex === index ? stopSpeaking() : speak(index, message.content))}
                        aria-pressed={speakingIndex === index}
                        className="-ml-2 mt-1.5 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-subtle transition-colors hover:bg-accent hover:text-foreground"
                      >
                        {speakingIndex === index ? <VolumeX aria-hidden="true" className="size-3.5" /> : <Volume2 aria-hidden="true" className="size-3.5" />}
                        {speakingIndex === index ? "Stop" : "Read aloud"}
                      </button>
                    </div>
                  </div>
                ),
              )
            )}
            {loading && (
              <div className="grid animate-fade grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <LogoMark className="size-7 rounded-md" />
                <span className="flex h-7 items-center gap-1" role="status">
                  <span className="sr-only">{BOT_NAME} AI is writing a reply</span>
                  {[0, 1, 2].map((dot) => (
                    <span key={dot} aria-hidden="true" style={{ animationDelay: `${dot * 140}ms` }} className="size-1.5 animate-dot rounded-full bg-muted-foreground" />
                  ))}
                </span>
              </div>
            )}
            {error && (
              <div role="alert" className="flex animate-message items-start justify-between gap-3 rounded-lg border border-warning/25 bg-warning/5 px-3.5 py-3 text-sm leading-6 text-foreground">
                <span>{error}</span>
                {messages.at(-1)?.role === "user" && (
                  <Button type="button" variant="secondary" size="xs" onClick={() => void ask(messages)} disabled={loading}>
                    <RotateCcw />
                    Retry
                  </Button>
                )}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-border p-3">
            <div className="field flex items-end gap-2 rounded-xl p-1.5 pl-3.5 focus-within:border-foreground/40 focus-within:shadow-[0_0_0_3px_oklch(1_0_0/8%)]">
              <textarea
                ref={inputRef}
                value={input}
                rows={1}
                maxLength={2000}
                onChange={(event) => {
                  setInput(event.target.value);
                  event.target.style.height = "auto";
                  event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder={`Message ${BOT_NAME} AI`}
                aria-label="Your question"
                className="max-h-[120px] min-h-9 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-sm leading-6 text-foreground outline-hidden placeholder:text-subtle"
              />
              <Button type="submit" size="icon-sm" disabled={!input.trim() || loading} aria-label="Send message">
                <ArrowUp />
              </Button>
            </div>
            <p className="mt-2 text-center text-[11px] leading-4 text-subtle">
              {voiceEnabled ? "Voice replies are on · " : ""}
              {BOT_NAME} AI can make mistakes. Check important setup details.
            </p>
          </form>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : onOpenChange(true))}
        aria-expanded={open}
        aria-label={open ? `Close ${BOT_NAME} AI chat` : `Open ${BOT_NAME} AI chat`}
        className="group fixed bottom-5 right-5 z-50 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-button transition-transform hover:-translate-y-0.5 active:scale-95 active:duration-75 sm:bottom-6 sm:right-6 sm:size-14"
      >
        <span key={open ? "close" : "open"} className="animate-fade">
          {open ? <X aria-hidden="true" className="size-5 sm:size-6" /> : <MessageCircle aria-hidden="true" className="size-5 sm:size-6" />}
        </span>
      </button>
    </>
  );
}

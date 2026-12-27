import { Hash } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { BOT_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LogoMark } from "./Logo";

type Tone = "neutral" | "success" | "warning";

const TONE: Record<Tone, string> = {
  neutral: "border-l-foreground/45",
  success: "border-l-success",
  warning: "border-l-warning",
};

/**
 * A Discord-style channel window used for example conversations.
 * The transcript is described once for screen readers; real controls go in `footer`.
 */
export function DiscordWindow({
  channel,
  description,
  children,
  footer,
  className,
}: {
  channel: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("overflow-hidden rounded-2xl border border-border-strong bg-chat shadow-window", className)}>
      <figcaption className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-foreground">
          <Hash aria-hidden="true" className="size-4 shrink-0 text-subtle" />
          <span className="truncate">{channel}</span>
        </span>
        <span className="eyebrow shrink-0 rounded-full border border-border px-2 py-1 text-[10px]">Example</span>
        <span className="sr-only">{description}</span>
      </figcaption>
      <div aria-hidden="true" className="flex min-h-[19rem] flex-col justify-end gap-5 px-4 py-5 sm:px-5">
        {children}
      </div>
      {footer ? <div className="border-t border-border px-4 py-3">{footer}</div> : null}
    </figure>
  );
}

const row = "grid grid-cols-[auto_minmax(0,1fr)] gap-3 animate-message stagger";

export function UserMessage({ name, time, text, index = 0 }: { name: string; time: string; text: string; index?: number }) {
  return (
    <div className={row} style={{ "--i": index } as CSSProperties}>
      <span className="flex size-10 items-center justify-center rounded-full bg-elevated text-sm font-semibold uppercase text-muted-foreground">
        {name.slice(0, 1)}
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-semibold text-foreground">{name}</span>
          <span className="text-xs text-subtle">{time}</span>
        </p>
        <p className="mt-0.5 text-[15px] leading-6 text-foreground/90">{text}</p>
      </div>
    </div>
  );
}

export function BotMessage({
  time,
  tone = "neutral",
  title,
  children,
  index = 0,
}: {
  time: string;
  tone?: Tone;
  title: string;
  children: ReactNode;
  index?: number;
}) {
  return (
    <div className={row} style={{ "--i": index } as CSSProperties}>
      <LogoMark className="size-10 rounded-full" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span className="font-semibold text-foreground">{BOT_NAME}</span>
          <span className="rounded bg-elevated px-1.5 text-[10px] font-bold uppercase leading-4 tracking-wide text-muted-foreground">
            App
          </span>
          <span className="text-xs text-subtle">{time}</span>
        </p>
        <div className={cn("mt-1.5 rounded-md border-l-[3px] bg-chat-embed px-3.5 py-3 text-sm leading-6", TONE[tone])}>
          <p className="font-semibold text-foreground">{title}</p>
          <div className="mt-0.5 text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Discord-style message buttons. Illustrative only, so they are not focusable. */
export function ChatButtons({ labels }: { labels: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {labels.map((label) => (
        <span key={label} className="rounded-md bg-elevated px-3 py-1.5 text-xs font-semibold text-foreground">
          {label}
        </span>
      ))}
    </div>
  );
}

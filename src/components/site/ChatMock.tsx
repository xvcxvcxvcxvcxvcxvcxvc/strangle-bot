import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { BOT_NAME } from "@/lib/site";
import { LogoMark } from "./Logo";

type Tone = "brand" | "success" | "warning";

const TONE: Record<Tone, string> = {
  brand: "border-l-brand",
  success: "border-l-success",
  warning: "border-l-warning",
};

export function ChatWindow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="rounded-2xl border bg-chat p-5 shadow-2xl sm:p-6"
    >
      <div className="space-y-5">{children}</div>
    </div>
  );
}

export function UserMessage({ name, time, text }: { name: string; time: string; text: string }) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
      <span className="flex size-10 items-center justify-center rounded-full bg-accent text-sm font-semibold uppercase">
        {name.slice(0, 1)}
      </span>
      <div className="min-w-0">
        <p className="text-sm">
          <span className="font-semibold">{name}</span>{" "}
          <span className="text-xs text-muted-foreground">{time}</span>
        </p>
        <p className="mt-0.5 font-mono text-sm text-foreground/90">{text}</p>
      </div>
    </div>
  );
}

export function BotMessage({
  time,
  tone = "brand",
  title,
  children,
}: {
  time: string;
  tone?: Tone;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
      <LogoMark className="size-10" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span className="font-semibold">{BOT_NAME}</span>
          <span className="rounded bg-brand px-1 text-[10px] font-semibold uppercase leading-4">
            App
          </span>
          <span className="text-xs text-muted-foreground">{time}</span>
        </p>
        <div className={cn("mt-1.5 rounded-md border-l-4 bg-chat-embed p-3.5 text-sm", TONE[tone])}>
          <p className="font-semibold">{title}</p>
          <div className="mt-1 space-y-1 text-muted-foreground">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function ChatButtons({ labels }: { labels: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {labels.map((l) => (
        <span key={l} className="rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-foreground">
          {l}
        </span>
      ))}
    </div>
  );
}

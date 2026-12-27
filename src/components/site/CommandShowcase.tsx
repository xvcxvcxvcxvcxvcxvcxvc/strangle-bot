import { Coins, Gavel, Music, RotateCcw, ShieldAlert, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { BotMessage, ChatButtons, DiscordWindow, UserMessage } from "@/components/site/ChatMock";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BOT_NAME } from "@/lib/site";

type Reply = { time: string; title: string; tone?: "neutral" | "success" | "warning"; body: ReactNode };
type Demo = {
  id: string;
  label: string;
  icon: LucideIcon;
  title: string;
  text: string;
  channel: string;
  description: string;
  /** What a member types. Omitted when Strangle acts on its own. */
  prompt?: { name: string; time: string; text: string };
  replies: Reply[];
};

const DEMOS: Demo[] = [
  {
    id: "protection",
    label: "Raid protection",
    icon: ShieldAlert,
    title: "Raids and rogue staff, shut down in seconds.",
    text: `Mass bans, deleted channels, unknown bots, join floods. ${BOT_NAME} steps in first and tells you who did it.`,
    channel: "security-log",
    description: `Example: ${BOT_NAME} removes an unapproved bot, then strips roles from a staff member who deleted channels.`,
    replies: [
      {
        time: "Today at 3:12 AM",
        title: "Raid protection",
        body: (
          <p>
            <b>@nova</b> added a bot that isn't approved. <b>Removed it.</b>
          </p>
        ),
      },
      {
        time: "Today at 3:12 AM",
        title: "Raid protection",
        body: (
          <p>
            <b>@nova</b> deleted 6 channels in a minute. <b>Took their roles.</b>
          </p>
        ),
      },
    ],
  },
  {
    id: "moderation",
    label: "Moderation",
    icon: Gavel,
    title: "Every punishment, on the record.",
    text: "Bans, timeouts and warnings become numbered cases, so any mod can look back at what happened and why.",
    channel: "staff",
    description: `Example: a moderator bans a member and ${BOT_NAME} logs it as a numbered case.`,
    prompt: { name: "mara", time: "Today at 10:39 PM", text: "Ban @nova for spamming invites" },
    replies: [
      {
        time: "Today at 10:39 PM",
        title: "Banned nova",
        body: (
          <>
            <p>Case #128 · logged to #mod-log</p>
            <p>
              <b>Reason</b> spamming invites
            </p>
            <p>
              <b>Messages cleared</b> last 24 hours
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "music",
    label: "Music",
    icon: Music,
    title: "Paste a link. Hear it in voice.",
    text: "Queue songs and playlists, skip, loop and pull up lyrics without leaving the chat.",
    channel: "music",
    description: `Example: a member asks for a song and ${BOT_NAME} starts playing it.`,
    prompt: { name: "jules", time: "Today at 8:02 PM", text: "Play Midnight City" },
    replies: [
      {
        time: "Today at 8:02 PM",
        title: "Now playing",
        tone: "success",
        body: (
          <>
            <p>
              <b>Midnight City</b>
            </p>
            <p>4:03 · requested by jules · 3 more in queue</p>
            <ChatButtons labels={["Pause", "Skip", "Loop", "Lyrics"]} />
          </>
        ),
      },
    ],
  },
  {
    id: "economy",
    label: "Economy",
    icon: Coins,
    title: "An economy your members will fight over.",
    text: "Work shifts, pull heists, buy from the shop and climb the leaderboard. Everyone starts with $1,000.",
    channel: "casino",
    description: `Example: a member starts a heist and ${BOT_NAME} opens it for others to join.`,
    prompt: { name: "mara", time: "Today at 9:15 PM", text: "Start a heist" },
    replies: [
      {
        time: "Today at 9:15 PM",
        title: "Heist starting",
        tone: "warning",
        body: (
          <>
            <p>
              <b>@mara</b> is hitting the vault. 30 seconds to join.
            </p>
            <p>Crew 3/5 · pot $12,400 · success about 62%</p>
            <ChatButtons labels={["Join crew", "Tip off the cops"]} />
          </>
        ),
      },
    ],
  },
];

const TYPE_MS = 34;
const SEND_PAUSE_MS = 320;
const REPLY_MS = 620;

function stepCount(demo: Demo) {
  return demo.replies.length + (demo.prompt ? 1 : 0);
}

/**
 * Plays a demo the way it would happen in Discord: the member types, sends, and
 * Strangle answers. The first view is shown complete; playback runs when the visitor
 * switches tab or presses Replay, and is skipped for reduced-motion visitors.
 */
function usePlayback(demo: Demo, run: number) {
  const total = stepCount(demo);
  const [typed, setTyped] = useState(0);
  const [shown, setShown] = useState(total);

  useEffect(() => {
    // Run 0 is the first view, which is shown complete.
    if (run === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(0);
      setShown(total);
      return;
    }

    const timers: number[] = [];
    const at = (delay: number, fn: () => void) => timers.push(window.setTimeout(fn, delay));
    const length = demo.prompt?.text.length ?? 0;

    setTyped(0);
    setShown(0);
    let clock = 260;
    for (let i = 1; i <= length; i++) {
      clock += TYPE_MS;
      at(clock, () => setTyped(i));
    }
    if (length) {
      clock += SEND_PAUSE_MS;
      at(clock, () => {
        setTyped(0);
        setShown(1);
      });
    }
    for (let step = length ? 2 : 1; step <= total; step++) {
      clock += REPLY_MS;
      at(clock, () => setShown(step));
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [demo, run, total]);

  return { typed, shown, playing: shown < total };
}

function Composer({ demo, typed, playing, onReplay }: { demo: Demo; typed: number; playing: boolean; onReplay: () => void }) {
  const text = demo.prompt?.text.slice(0, typed) ?? "";
  return (
    <div className="flex items-center gap-2">
      <div aria-hidden="true" className="flex h-10 min-w-0 flex-1 items-center rounded-lg bg-elevated px-3.5 text-sm">
        {text ? (
          <span className="truncate text-foreground">{text}</span>
        ) : (
          <span className="truncate text-subtle">
            {demo.prompt ? `Message #${demo.channel}` : `${BOT_NAME} acts on its own here`}
          </span>
        )}
        {playing && demo.prompt ? <span className="ml-0.5 h-4 w-px shrink-0 animate-caret bg-foreground" /> : null}
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={onReplay} disabled={playing}>
        <RotateCcw />
        Replay
      </Button>
    </div>
  );
}

export function CommandShowcase() {
  const [active, setActive] = useState(DEMOS[0]?.id ?? "");
  const [run, setRun] = useState(0);
  const demo = DEMOS.find((item) => item.id === active) ?? DEMOS[0];
  if (!demo) return null;

  return (
    <ShowcaseBody
      demo={demo}
      run={run}
      onSelect={(id) => {
        setActive(id);
        setRun((value) => value + 1);
      }}
      onReplay={() => setRun((value) => value + 1)}
    />
  );
}

function ShowcaseBody({ demo, run, onSelect, onReplay }: { demo: Demo; run: number; onSelect: (id: string) => void; onReplay: () => void }) {
  const { typed, shown, playing } = usePlayback(demo, run);
  const offset = demo.prompt ? 1 : 0;

  return (
    <Tabs value={demo.id} onValueChange={onSelect}>
      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <TabsList aria-label="Choose a feature to preview" className="h-auto w-max gap-1 rounded-xl border border-border bg-surface p-1 sm:mx-auto sm:flex">
          {DEMOS.map(({ id, label, icon: Icon }) => (
            <TabsTrigger
              key={id}
              value={id}
              className="gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-0 data-[state=active]:bg-elevated data-[state=active]:text-foreground data-[state=active]:shadow-panel"
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {DEMOS.map((item) => (
        <TabsContent
          key={item.id}
          value={item.id}
          className="mt-8 grid items-center gap-8 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring focus-visible:ring-0 lg:mt-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16"
        >
          <div key={`${item.id}-copy`} className="animate-fade">
            <p className="eyebrow flex items-center gap-2">
              <item.icon aria-hidden="true" className="size-3.5" />
              {item.label}
            </p>
            <h3 className="mt-4 text-3xl font-semibold leading-[1.1] text-foreground sm:text-4xl">{item.title}</h3>
            <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">{item.text}</p>
          </div>

          <DiscordWindow
            channel={item.channel}
            description={item.description}
            footer={<Composer demo={item} typed={typed} playing={playing} onReplay={onReplay} />}
          >
            {item.prompt && shown >= 1 ? (
              <UserMessage key={`${run}-prompt`} name={item.prompt.name} time={item.prompt.time} text={item.prompt.text} />
            ) : null}
            {item.replies.map((reply, index) =>
              shown >= index + 1 + offset ? (
                <BotMessage key={`${run}-${index}`} time={reply.time} title={reply.title} {...(reply.tone ? { tone: reply.tone } : {})}>
                  {reply.body}
                </BotMessage>
              ) : null,
            )}
          </DiscordWindow>
        </TabsContent>
      ))}
    </Tabs>
  );
}

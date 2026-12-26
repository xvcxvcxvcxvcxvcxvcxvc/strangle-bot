import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  Gamepad2,
  Hand,
  LifeBuoy,
  Mic,
  ScrollText,
  Tags,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { BotMessage, ChatButtons, ChatWindow, UserMessage } from "@/components/site/ChatMock";
import { DiscordIcon, LogoMark } from "@/components/site/Logo";
import { WaveField } from "@/components/site/WaveField";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BOT_AVATAR_URL, BOT_NAME, INVITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = "Strangle — the Discord bot that runs your server";
const DESCRIPTION =
  "Strangle is a free Discord bot for moderation, raid protection, music and a server economy. Add it in one click.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: BOT_AVATAR_URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: BOT_AVATAR_URL },
    ],
  }),
  component: Index,
});

const NAV = [
  { href: "#features", label: "Features" },
  { href: "#commands", label: "Commands" },
  { href: "#faq", label: "FAQ" },
];

const COMMANDS = [
  "/ban", "/timeout", "/warn", "/purge", "/lockdown", "/antiraid", "/whitelist", "/play",
  "/queue", "/skip", "/lyrics", "/work", "/heist", "/shop", "/balance", "/ticket",
  "/autorole", "/welcome", "/logs", "/giveaway",
];

const EXTRAS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Ticket, title: "Tickets", text: "Private support threads opened from a single button." },
  { icon: Tags, title: "Roles", text: "Auto roles on join and pick-your-own role menus." },
  { icon: Mic, title: "Voice channels", text: "Members create their own temporary voice rooms." },
  { icon: Hand, title: "Welcome messages", text: "Greet new members with your own words and picture." },
  { icon: ScrollText, title: "Logs", text: "Edits, deletes, joins and leaves in one quiet channel." },
  { icon: Bell, title: "Giveaways", text: "Timed giveaways with fair, automatic winner picks." },
  { icon: Gamepad2, title: "Mini games", text: "Quick games to keep chat busy between events." },
  { icon: LifeBuoy, title: "Setup help", text: "One command walks you through everything." },
];

const FAQ = [
  {
    q: `Is ${BOT_NAME} free?`,
    a: `Yes. Every feature on this page is free to use in any server.`,
  },
  {
    q: "How do I add it to my server?",
    a: `Press "Add to Discord", choose your server and confirm. You need the Manage Server permission.`,
  },
  {
    q: "What permissions does it need?",
    a: `${BOT_NAME} asks for what moderation and raid protection need: managing roles, channels and members. You can turn off any feature you don't use.`,
  },
  {
    q: "Can I choose which features are on?",
    a: "Yes. Each part — moderation, raid protection, music and the economy — can be switched on or off per server.",
  },
];

function InviteButton({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <a
      href={INVITE_URL}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        size === "lg" ? "h-13 px-7 text-base" : "h-11 px-5 text-sm",
        className,
      )}
    >
      <DiscordIcon />
      Add to Discord
    </a>
  );
}

function Feature({
  eyebrow,
  title,
  text,
  flip,
  children,
}: {
  eyebrow: string;
  title: string;
  text: string;
  flip?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div className={cn(flip && "lg:order-2")}>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">{text}</p>
      </div>
      <div className={cn(flip && "lg:order-1")}>{children}</div>
    </div>
  );
}

function Index() {
  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.06] bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <a href="#top" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
            <LogoMark />
            {BOT_NAME.toLowerCase()}
          </a>
          <nav aria-label="Main" className="hidden gap-7 text-sm font-medium text-muted-foreground md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-foreground">
                {n.label}
              </a>
            ))}
          </nav>
          <InviteButton />
        </div>
      </header>

      <main id="top">
        <section className="relative isolate overflow-hidden">
          <WaveField />
          <div className="relative mx-auto flex min-h-[48rem] max-w-5xl flex-col items-center px-5 pt-40 pb-40 text-center">
            <div className="mb-8 flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 shadow-2xl shadow-black/20 backdrop-blur">
              <span className="relative">
                <img
                  src={BOT_AVATAR_URL}
                  alt="Strangle Discord bot profile"
                  className="size-14 rounded-2xl object-cover ring-1 ring-white/20 shadow-xl shadow-brand/20 sm:size-16"
                />
                <span className="absolute -right-1 -bottom-1 size-4 rounded-full border-[3px] border-background bg-emerald-400" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold text-foreground">{BOT_NAME}</span>
                <span className="block text-xs text-muted-foreground">Discord bot · Ready to join</span>
              </span>
            </div>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tighter text-balance drop-shadow-[0_8px_35px_rgba(0,0,0,0.35)] sm:text-7xl lg:text-8xl">
              {BOT_NAME.toLowerCase()} keeps your server in line
            </h1>
            <p className="mt-7 max-w-xl text-lg text-muted-foreground sm:text-xl">
              Moderation, raid protection, music and a full server economy. All in one free bot.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <InviteButton size="lg" />
              <a
                href="#commands"
                className="inline-flex h-13 items-center rounded-full border bg-secondary px-7 text-base font-semibold transition-colors hover:bg-accent"
              >
                See the commands
              </a>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-10 space-y-28 px-5 py-24 sm:space-y-36">
          <Feature
            eyebrow="Raid protection"
            title="Raids and rogue staff, shut down in seconds."
            text={`Mass bans, deleted channels, unknown bots, join floods. ${BOT_NAME} steps in first and tells you who did it.`}
          >
            <ChatWindow label={`Example: ${BOT_NAME} removing an unapproved bot and stripping roles from a staff member who deleted channels`}>
              <BotMessage time="Today at 3:12 AM" title="Raid protection">
                <p>
                  <span className="text-foreground">@nova</span> added a bot that isn't approved.{" "}
                  <strong className="text-foreground">Removed it.</strong>
                </p>
              </BotMessage>
              <BotMessage time="Today at 3:12 AM" title="Raid protection">
                <p>
                  <span className="text-foreground">@nova</span> deleted 6 channels in a minute.{" "}
                  <strong className="text-foreground">Took their roles.</strong>
                </p>
              </BotMessage>
            </ChatWindow>
          </Feature>

          <Feature
            flip
            eyebrow="Moderation"
            title="Every punishment, on the record."
            text="Bans, timeouts and warnings become numbered cases, so any mod can look back at what happened and why."
          >
            <ChatWindow label={`Example: a moderator bans a member and ${BOT_NAME} logs it as a numbered case`}>
              <UserMessage name="mara" time="Today at 10:39 PM" text="/ban @nova spamming invites" />
              <BotMessage time="Today at 10:39 PM" title="Banned nova">
                <p>Case #128 · logged to #mod-log</p>
                <p>
                  <span className="text-foreground">Reason</span> spamming invites
                </p>
                <p>
                  <span className="text-foreground">Messages cleared</span> last 24 hours
                </p>
              </BotMessage>
            </ChatWindow>
          </Feature>

          <Feature
            eyebrow="Music"
            title="Paste a link. Hear it in voice."
            text="Queue songs and playlists, skip, loop and pull up lyrics without leaving the chat."
          >
            <ChatWindow label={`Example: a member asks for a song and ${BOT_NAME} starts playing it`}>
              <UserMessage name="jules" time="Today at 8:02 PM" text="/play midnight city" />
              <BotMessage time="Today at 8:02 PM" tone="success" title="Now playing">
                <p className="text-foreground">Midnight City</p>
                <p>4:03 · requested by jules · 3 more in queue</p>
                <ChatButtons labels={["Pause", "Skip", "Loop", "Lyrics"]} />
              </BotMessage>
            </ChatWindow>
          </Feature>

          <Feature
            flip
            eyebrow="Economy"
            title="An economy your members will fight over."
            text="Work shifts, pull heists, buy from the shop and climb the leaderboard. Everyone starts with $1,000."
          >
            <ChatWindow label={`Example: a member starts a heist and ${BOT_NAME} opens it for others to join`}>
              <UserMessage name="mara" time="Today at 9:15 PM" text="/heist" />
              <BotMessage time="Today at 9:15 PM" tone="warning" title="Heist starting">
                <p>
                  <span className="text-foreground">@mara</span> is hitting the vault. 30 seconds to
                  join.
                </p>
                <p>Crew 3/5 · pot $12,400 · success about 62%</p>
                <ChatButtons labels={["Join crew", "Tip off the cops"]} />
              </BotMessage>
            </ChatWindow>
          </Feature>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-12">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">And the rest of the job.</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXTRAS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border bg-surface p-6">
                <Icon aria-hidden="true" className="size-6 text-brand" />
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="commands" className="mx-auto max-w-6xl scroll-mt-10 px-5 py-24">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Commands</h2>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            Type <span className="font-mono text-foreground">/</span> in any channel to see them all.
            Here are a few to start with.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {COMMANDS.map((c) => (
              <li key={c} className="rounded-full border bg-surface px-4 py-2 font-mono text-sm">
                {c}
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-10 px-5 py-12">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Questions</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQ.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-lg">{f.q}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24">
          <div className="relative isolate overflow-hidden rounded-3xl border bg-surface px-6 py-20 text-center">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-40 -z-10 mx-auto size-96 rounded-full bg-brand/30 blur-3xl"
            />
            <h2 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Get a grip on your server.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">Free, and set up in about a minute.</p>
            <InviteButton size="lg" className="mt-9" />
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground">
          <span className="flex items-center gap-2 font-semibold text-foreground">
            <LogoMark className="size-6" />
            {BOT_NAME.toLowerCase()}
          </span>
          <span>{BOT_NAME} is not affiliated with Discord.</span>
        </div>
      </footer>
    </div>
  );
}

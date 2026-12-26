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
import { useEffect, type ReactNode } from "react";

import { BotMessage, ChatButtons, ChatWindow, UserMessage } from "@/components/site/ChatMock";
import { DiscordIcon, LogoMark } from "@/components/site/Logo";
import { WaveField } from "@/components/site/WaveField";
import { StrangleAI } from "@/components/site/StrangleAI";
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
  { href: "https://forms.gle/1kGnHRnArkbK88tF7", label: "Support" },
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
    <div data-reveal="up" className="group grid items-center gap-10 rounded-[2rem] border border-white/[0.07] bg-gradient-to-br from-white/[0.035] to-transparent p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-12">
      <div className={cn(flip && "lg:order-2")}>
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-white"><span className="h-px w-7 bg-white" />{eyebrow}</p>
        <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.04em] text-balance text-white sm:text-5xl">
          {title}
        </h2>
        <p className="mt-5 max-w-md text-base leading-8 text-zinc-400 sm:text-lg">{text}</p>
      </div>
      <div className={cn(flip && "lg:order-1")}>{children}</div>
    </div>
  );
}

function Index() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -48px 0px" });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/[0.07] bg-black/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-3 sm:px-6 sm:py-4">
          <a href="#top" aria-label={`${BOT_NAME} home`} className="flex items-center gap-3 text-xl font-bold tracking-tight">
            <LogoMark />
            {BOT_NAME.toLowerCase()}
          </a>
          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-zinc-400 md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} target={n.href.startsWith("http") ? "_blank" : undefined} rel={n.href.startsWith("http") ? "noreferrer" : undefined} className="transition-colors hover:text-white">
                {n.label}
              </a>
            ))}
          </nav>
          <InviteButton className="h-10 px-4 text-xs sm:h-11 sm:px-5 sm:text-sm" />
          <nav aria-label="Mobile navigation" className="order-3 flex w-full items-center justify-center gap-7 border-t border-white/[0.07] pt-3 text-xs font-medium text-zinc-400 md:hidden">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-white">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="relative isolate overflow-hidden border-b border-white/[0.06] bg-black">
          <WaveField />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.10),transparent_52%)]" />
          <div className="relative mx-auto grid min-h-[48rem] max-w-7xl items-center gap-16 px-6 pb-24 pt-36 lg:grid-cols-[1.05fr_0.95fr] lg:pt-40">
            <div className="relative z-10" data-reveal="left">
            <div className="hero-badge mb-8 inline-flex w-fit items-center gap-3 rounded-full border border-white/20 bg-white/[0.07] px-4 py-2.5 shadow-[0_0_40px_rgba(255,255,255,0.08)] backdrop-blur">
              <span className="relative">
                <img
                  src={BOT_AVATAR_URL}
                  alt="Strangle Discord bot profile"
                  className="size-12 rounded-xl object-cover ring-1 ring-white/20 shadow-xl shadow-white/10 sm:size-14"
                />
                <span className="absolute -right-1 -bottom-1 size-4 rounded-full border-[3px] border-background bg-emerald-400" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold text-foreground">{BOT_NAME}</span>
                <span className="block text-xs text-zinc-400">DISCORD BOT · SERVER TOOLKIT</span>
              </span>
            </div>
            <h1 data-reveal="up" className="hero-title max-w-3xl text-5xl font-black leading-[0.98] tracking-[-0.065em] text-balance text-white sm:text-7xl lg:text-[5.6rem]">
              Your server.
              <span className="block bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">{BOT_NAME.toLowerCase()} in control.</span>
            </h1>
            <p data-reveal="up" className="hero-copy mt-7 max-w-xl text-lg leading-8 text-zinc-400 sm:text-xl">
              The tools your community needs, without the clutter. Lock down raids, keep moderation accountable, play music and build an economy — all from Discord.
            </p>
            <div data-reveal="up" className="hero-actions mt-10 flex flex-wrap items-center gap-3">
              <InviteButton size="lg" />
              <a
                href="#commands"
                className="inline-flex h-13 items-center rounded-full border border-white/10 bg-white/[0.04] px-7 text-base font-semibold text-white transition-all hover:border-white/20 hover:bg-white/[0.08]"
              >
                See the commands
              </a>
            </div>
          </div>
          <div data-reveal="right" className="hero-preview relative mx-auto w-full max-w-xl lg:ml-auto">
            <div className="absolute -inset-8 rounded-[2.5rem] bg-white/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#090909] shadow-[0_30px_100px_rgba(0,0,0,0.75)]">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                <div className="flex items-center gap-3"><img src={BOT_AVATAR_URL} alt="" className="size-9 rounded-xl" /><div><p className="text-sm font-semibold text-white">Strangle</p><p className="text-xs text-zinc-500">SERVER CONTROL</p></div></div>
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-bold tracking-wider text-zinc-200">PREVIEW</span>
              </div>
              <div className="space-y-4 p-5 sm:p-7">
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Example activity</span><span className="text-xs text-zinc-600">UI PREVIEW</span></div><p className="mt-3 text-sm font-semibold text-white">Unapproved bot detected</p><p className="mt-1 text-sm text-zinc-500">An example of how a security alert can appear in your server.</p><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full w-full rounded-full bg-gradient-to-r from-zinc-600 to-white" /></div></div>
                <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-xs text-zinc-500">Protection</p><p className="mt-2 text-xl font-bold text-white">Active</p><p className="mt-1 text-xs text-zinc-200">Protection tools</p></div><div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-xs text-zinc-500">Moderation</p><p className="mt-2 text-xl font-bold text-white">Tracked</p><p className="mt-1 text-xs text-zinc-400">Moderation tools</p></div></div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.045] p-4"><p className="font-mono text-xs text-white">/lockdown <span className="text-zinc-500">— secure the server</span></p><p className="mt-2 text-xs text-zinc-500">Fast actions. Clear logs. No dashboard maze.</p></div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs tracking-wide text-zinc-600">Illustrative preview — not live server data.</p>
          </div>
          </div>
        </section>

        <section id="features" data-reveal="up" className="mx-auto max-w-7xl scroll-mt-10 space-y-8 px-6 py-28 sm:space-y-10">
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

        <section data-reveal="up" className="mx-auto max-w-7xl border-t border-white/[0.06] px-6 py-28">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-white">BUILT FOR YOUR COMMUNITY</p>
          <h2 className="mt-4 max-w-2xl text-4xl font-bold tracking-[-0.045em] text-white sm:text-5xl">Everything else, already covered.</h2>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXTRAS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.045]">
                <Icon aria-hidden="true" className="size-6 text-brand" />
                <h3 className="mt-5 font-semibold text-white">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="commands" data-reveal="up" className="scroll-mt-10 border-y border-white/[0.06] bg-[#050505] px-6 py-28">
          <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-white">SIMPLE TO USE</p>
          <h2 className="mt-4 text-4xl font-bold tracking-[-0.045em] text-white sm:text-5xl">One slash away.</h2>
          <p className="mt-4 max-w-xl text-lg leading-8 text-zinc-400">
            Type <span className="font-mono text-foreground">/</span> in any channel to see them all.
            Here are a few to start with.
          </p>
          <ul className="mt-10 flex flex-wrap gap-3">
            {COMMANDS.map((c) => (
              <li key={c} className="rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-2.5 font-mono text-sm text-zinc-300 transition-all hover:border-white/30 hover:bg-white/[0.06] hover:text-white">
                {c}
              </li>
            ))}
          </ul>
          </div>
        </section>

        <section id="faq" data-reveal="up" className="mx-auto max-w-3xl scroll-mt-10 px-6 py-28">
          <p className="text-center text-xs font-bold uppercase tracking-[0.24em] text-white">GOOD TO KNOW</p>
          <h2 className="mt-4 text-center text-4xl font-bold tracking-[-0.045em] text-white sm:text-5xl">Questions, answered.</h2>
          <Accordion type="single" collapsible className="mt-10 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6">
            {FAQ.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-lg">{f.q}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section data-reveal="up" className="mx-auto max-w-7xl px-6 py-28">
          <div className="cta-panel relative isolate overflow-hidden rounded-[2rem] border border-white/20 bg-[#080808] px-6 py-24 text-center shadow-[0_30px_100px_rgba(0,0,0,0.55)]">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-40 -z-10 mx-auto size-[34rem] rounded-full bg-white/10 blur-[110px]"
            />
            <h2 className="mx-auto max-w-3xl text-4xl font-black tracking-[-0.055em] text-balance text-white sm:text-6xl">
              Get a grip on your server.
            </h2>
            <p className="mt-5 text-lg text-zinc-400">Free to add. Ready in minutes. Built to keep your server running smoothly.</p>
            <InviteButton size="lg" className="mt-9" />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] bg-black">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground">
          <span className="flex items-center gap-2 font-semibold text-foreground">
            <LogoMark className="size-6" />
            {BOT_NAME.toLowerCase()}
          </span>
          <span>{BOT_NAME} is not affiliated with Discord.</span>
        </div>
      </footer>
      <StrangleAI />
    </div>
  );
}

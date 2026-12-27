import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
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
import { useState, type CSSProperties } from "react";

import { CommandShowcase } from "@/components/site/CommandShowcase";
import { InviteButton } from "@/components/site/InviteButton";
import { LogoMark } from "@/components/site/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { StrangleAI } from "@/components/site/StrangleAI";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import { BOT_AVATAR_URL, BOT_NAME, SUPPORT_URL } from "@/lib/site";

const TITLE = "Strangle — one control center for your Discord server";
const DESCRIPTION =
  "Bring moderation, server protection, music, tickets and community tools together with Strangle — the all-in-one Discord bot built for smoother communities.";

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

const STEPS = [
  { title: "Add it to Discord", text: `Press "Add to Discord" and sign in to Discord if asked.` },
  { title: "Choose your server", text: "Pick the server and confirm. You need the Manage Server permission." },
  { title: "Switch on what you need", text: "Moderation, raid protection, music and the economy can each be turned on or off per server." },
];

const FAQ = [
  { q: `Is ${BOT_NAME} free?`, a: "Yes. Every feature on this page is free to use in any server." },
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

const section = "mx-auto max-w-6xl px-5 sm:px-8";
const i = (index: number) => ({ "--i": index }) as CSSProperties;

function Index() {
  useReveal();
  const [helperOpen, setHelperOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main id="main">
        <section className="site-hero relative overflow-hidden border-b border-border">
          <div aria-hidden="true" className="hero-backdrop" />
          <div className={`${section} site-hero-inner relative pb-20 pt-32 text-center sm:pb-28 sm:pt-44`}>
            <p className="site-hero-badge stagger mx-auto inline-flex animate-enter items-center gap-2.5 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-4 text-sm font-medium text-muted-foreground shadow-panel">
              <LogoMark className="size-6 rounded-full" />
              {BOT_NAME} · Discord bot
            </p>
            <h1 style={i(1)} className="site-hero-title stagger mx-auto mt-7 max-w-4xl animate-enter text-5xl font-semibold leading-[0.98] tracking-[-0.045em] text-foreground sm:text-7xl lg:text-[5.5rem]">
              One bot. <span className="text-muted-foreground">Your server, handled.</span>
            </h1>
            <p style={i(2)} className="site-hero-description stagger mx-auto mt-6 max-w-xl animate-enter text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Moderation, protection, music, tickets and community tools — all working together. Give your staff the
              controls they need and your members more reasons to stay.
            </p>
            <div style={i(3)} className="site-hero-actions stagger mt-9 flex animate-enter flex-col items-center justify-center gap-3 sm:flex-row">
              <InviteButton size="xl" className="w-full sm:w-auto" />
              <Button asChild variant="outline" size="xl" className="group w-full sm:w-auto">
                <Link to="/" hash="features">
                  See it in action
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>
            <p style={i(4)} className="site-hero-note stagger mt-5 animate-enter text-sm text-subtle">
              Free to add · Needs the Manage Server permission
            </p>
          </div>
        </section>

        <section id="features" className={`${section} scroll-mt-20 py-20 sm:py-28`}>
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">What {BOT_NAME} brings</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">
              Everything your community needs. <span className="text-muted-foreground">In one place.</span>
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">Pick a feature to see how it looks in your server.</p>
          </div>
          <div data-reveal className="site-showcase-shell mt-10 sm:mt-12">
            <CommandShowcase />
          </div>
        </section>

        <section id="toolkit" className="scroll-mt-20 border-y border-border bg-surface/40">
          <div className={`${section} py-20 sm:py-28`}>
            <div data-reveal className="max-w-2xl">
              <p className="eyebrow">Built for your community</p>
              <h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">Everything else, already covered.</h2>
            </div>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {EXTRAS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} data-reveal style={i(index % 4)}>
                  <div className="feature-card panel panel-interactive h-full p-5">
                    <span className="feature-card-icon flex size-9 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
                      <Icon aria-hidden="true" className="size-[18px]" />
                    </span>
                    <h3 className="mt-5 text-base font-semibold tracking-normal text-foreground">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="setup" className={`${section} scroll-mt-20 py-20 sm:py-28`}>
          <div data-reveal className="max-w-2xl">
            <p className="eyebrow">Setup</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">Running in three steps.</h2>
          </div>
          <ol className="mt-12 grid gap-3 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} data-reveal style={i(index)} className="setup-step panel p-6">
                <span className="font-mono text-sm text-subtle">0{index + 1}</span>
                <h3 className="mt-6 text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <div data-reveal className="panel mt-3 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xl font-semibold text-foreground">Manage it from the dashboard</h3>
              <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">
                Sign in with Discord to see the servers you administer, check where {BOT_NAME} is installed and browse its commands.
              </p>
            </div>
            <Button asChild variant="secondary" size="lg" className="group">
              <Link to="/dashboard">
                Open dashboard
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 border-t border-border">
          <div className={`${section} grid gap-10 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
            <div data-reveal>
              <p className="eyebrow">Good to know</p>
              <h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">Questions, answered.</h2>
              <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">Something else on your mind? Ask the helper, or message support.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button type="button" variant="secondary" onClick={() => setHelperOpen(true)}>
                  Ask {BOT_NAME} AI
                </Button>
                <Button asChild variant="ghost">
                  <a href={SUPPORT_URL} target="_blank" rel="noreferrer">
                    Contact support
                  </a>
                </Button>
              </div>
            </div>
            <Accordion data-reveal type="single" collapsible className="panel px-5 sm:px-6">
              {FAQ.map((item) => (
                <AccordionItem key={item.q} value={item.q} className="border-border last:border-b-0">
                  <AccordionTrigger className="min-h-14 py-5 font-display text-lg font-medium text-foreground hover:no-underline [&>svg]:text-subtle">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="max-w-xl pb-5 text-base leading-7 text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className={`${section} pb-20 sm:pb-28`}>
          <div data-reveal className="site-final-cta panel relative overflow-hidden px-6 py-16 text-center sm:py-24">
            <div aria-hidden="true" className="hero-backdrop" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-4xl font-semibold leading-[1.02] text-foreground sm:text-6xl">Get a grip on your server.</h2>
              <p className="mx-auto mt-4 max-w-md text-base leading-7 text-muted-foreground">
                Free to add. Ready in minutes. Built to keep your server running smoothly.
              </p>
              <InviteButton size="xl" className="mt-8" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <StrangleAI open={helperOpen} onOpenChange={setHelperOpen} />
    </div>
  );
}

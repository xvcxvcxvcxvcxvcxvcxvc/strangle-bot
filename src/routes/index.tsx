import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity, ArrowRight, Bell, Check, Gamepad2, Gavel,
  LifeBuoy, Mic, Music2, ScrollText, ShieldCheck,
  Sparkles, Tags, Ticket, Users, Zap, type LucideIcon,
} from "lucide-react";
import { useState, type CSSProperties } from "react";

import { CommandShowcase } from "@/components/site/CommandShowcase";
import { InviteButton } from "@/components/site/InviteButton";
import { LogoMark } from "@/components/site/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { StrangleAI } from "@/components/site/StrangleAI";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";
import { BOT_AVATAR_URL, BOT_NAME, SUPPORT_URL } from "@/lib/site";

const TITLE = "Strangle — one control center for your Discord server";
const DESCRIPTION = "Moderation, server protection, music, tickets and community tools — all in one powerful Discord bot.";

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

const EXTRAS: { icon: LucideIcon; title: string; text: string; tag: string }[] = [
  { icon: Ticket, title: "Support tickets", text: "Give members a private, organised way to reach your staff.", tag: "SUPPORT" },
  { icon: Tags, title: "Role menus", text: "Let members choose their own roles and interests.", tag: "COMMUNITY" },
  { icon: Mic, title: "Voice rooms", text: "Create temporary voice channels when members need them.", tag: "VOICE" },
  { icon: Bell, title: "Giveaways", text: "Run timed giveaways with automatic winner selection.", tag: "ENGAGEMENT" },
  { icon: ScrollText, title: "Server logs", text: "Keep track of edits, deletes, joins and important events.", tag: "INSIGHTS" },
  { icon: Gamepad2, title: "Mini games", text: "Give your members quick ways to have fun together.", tag: "COMMUNITY" },
  { icon: Users, title: "Welcome tools", text: "Make every new member feel like they belong.", tag: "ONBOARDING" },
  { icon: LifeBuoy, title: "Easy setup", text: "Get the essentials configured without the headache.", tag: "SETUP" },
];

const STEPS = [
  { title: "Invite Strangle", text: "Add the bot to your Discord server in a couple of clicks." },
  { title: "Choose your tools", text: "Enable the moderation, protection and community features you actually need." },
  { title: "Make it yours", text: "Fine-tune settings from the dashboard and let Strangle handle the busywork." },
];

const FAQ = [
  { q: `Is ${BOT_NAME} free?`, a: "You can add Strangle and start using its core server tools for free. Optional premium extras may be available separately." },
  { q: "How do I add it to my server?", a: "Press Add to Discord, choose your server and confirm. You need the Manage Server permission." },
  { q: "What permissions does it need?", a: "Strangle requests the permissions needed for the features you enable. Review the Discord permission screen before confirming." },
  { q: "Can I choose which features are on?", a: "Yes. Configure the tools your community needs and leave the rest switched off." },
];

const section = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const i = (index: number) => ({ "--i": index }) as CSSProperties;

function HeroPreview() {
  return (
    <div className="hero-preview-wrap relative mx-auto w-full max-w-[590px]">
      <div aria-hidden="true" className="hero-orbit hero-orbit-one" />
      <div aria-hidden="true" className="hero-orbit hero-orbit-two" />
      <div className="hero-preview relative overflow-hidden rounded-2xl border border-white/10 bg-[#111216]/95 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/10"><LogoMark className="size-7 rounded-lg ring-0" /></span>
            <div><p className="text-xs font-semibold text-white">your-server</p><p className="text-[10px] text-white/40">Illustrative dashboard</p></div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300"><span className="size-1.5 rounded-full bg-emerald-400" /> Sample dashboard</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[145px_minmax(0,1fr)]">
          <div className="hidden border-r border-white/[0.06] bg-white/[0.018] p-3 sm:block">
            <p className="mb-2 px-2 text-[9px] font-semibold tracking-[0.16em] text-white/30">SERVER</p>
            {["# general", "# announcements", "# mod-log", "# tickets", "◉  Lounge"].map((name, n) => <div key={name} className={`mb-1 rounded-md px-2 py-2 text-[10px] ${n === 2 ? "bg-white/10 text-white" : "text-white/40"}`}>{name}</div>)}
            <p className="mb-2 mt-5 px-2 text-[9px] font-semibold tracking-[0.16em] text-white/30">TOOLS</p>
            {["Moderation", "Protection", "Music"].map((name) => <div key={name} className="flex items-center gap-2 px-2 py-2 text-[10px] text-white/45"><span className="size-1.5 rounded-full bg-white/30" />{name}</div>)}
          </div>
          <div className="min-w-0 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold text-white">Security overview</p><p className="mt-1 text-[10px] text-white/35">A quick look at your community</p></div><Activity className="size-4 text-white/35" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3"><div className="flex items-center justify-between"><Gavel className="size-3.5 text-violet-300" /><span className="text-[9px] text-emerald-300">READY</span></div><p className="mt-3 text-xl font-semibold tracking-tight text-white">Active</p><p className="text-[10px] text-white/35">Moderation</p></div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3"><div className="flex items-center justify-between"><ShieldCheck className="size-3.5 text-emerald-300" /><span className="text-[9px] text-emerald-300">ON</span></div><p className="mt-3 text-xl font-semibold tracking-tight text-white">Enabled</p><p className="text-[10px] text-white/35">Protection</p></div>
            </div>
            <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
              <div className="mb-3 flex items-center justify-between"><p className="text-[10px] font-semibold text-white/75">Recent activity</p><span className="text-[9px] text-white/30">EXAMPLE</span></div>
              {[["ShieldCheck", "Raid protection is active", "Just now", "text-emerald-300"], ["Gavel", "Moderation case #128 logged", "2m ago", "text-violet-300"], ["Music2", "Music queue updated", "8m ago", "text-sky-300"]].map(([Icon, label, time, tone]) => <div key={label} className="flex items-center gap-2.5 border-t border-white/[0.055] py-2 first:border-0"><span className={tone}>{Icon === "ShieldCheck" ? <ShieldCheck className="size-3.5" /> : Icon === "Gavel" ? <Gavel className="size-3.5" /> : <Music2 className="size-3.5" />}</span><p className="min-w-0 flex-1 truncate text-[10px] text-white/65">{label}</p><span className="text-[9px] text-white/30">{time}</span></div>)}
            </div>
          </div>
        </div>
      </div>
      <div className="hero-float-card absolute -bottom-5 -left-3 hidden sm:flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1b21] px-3.5 py-3 shadow-xl sm:-left-8">
        <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300"><Check className="size-4" /></span>
        <div><p className="text-[11px] font-semibold text-white">Server protected</p><p className="text-[10px] text-white/40">Everything is running smoothly</p></div>
      </div>
      <div className="hero-float-card absolute -right-2 -top-5 hidden sm:flex items-center gap-2 rounded-xl border border-white/10 bg-[#1a1b21] px-3 py-2.5 shadow-xl sm:-right-5">
        <span className="flex size-7 items-center justify-center rounded-lg bg-violet-400/10 text-violet-300"><Zap className="size-3.5" /></span>
        <span className="text-[10px] font-semibold text-white">One bot. All connected.</span>
      </div>
    </div>
  );
}

function Index() {
  useReveal();
  const [helperOpen, setHelperOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-hidden">
      <SiteHeader />
      <main id="main">
        <section className="hero-section relative isolate overflow-hidden border-b border-border">
          <div aria-hidden="true" className="hero-backdrop" />
          <div aria-hidden="true" className="hero-colorwash" />
          <div className={`${section} relative grid min-h-0 items-center gap-10 pb-16 pt-28 sm:min-h-[760px] sm:gap-16 sm:pb-24 sm:pt-36 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:pb-28`}>
            <div className="relative z-10 mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
              <p className="stagger inline-flex animate-enter items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] py-1.5 pl-2 pr-3.5 text-xs font-medium text-white/65 shadow-panel"><span className="flex size-6 items-center justify-center rounded-full bg-white/10"><LogoMark className="size-6 rounded-full ring-0" /></span> The all-in-one Discord bot <span className="ml-1 size-1.5 rounded-full bg-emerald-400" /></p>
              <h1 style={i(1)} className="stagger animate-enter mt-7 text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-[4.5rem] xl:text-[5rem]">Your server.<br /><span className="hero-gradient-text">Under control.</span></h1>
              <p style={i(2)} className="stagger animate-enter mx-auto mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8 lg:mx-0">The tools your community needs, without the mess. Protect your server, keep things organised and give your members more reasons to stay.</p>
              <div style={i(3)} className="stagger animate-enter mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <InviteButton size="xl" className="w-full shadow-lg shadow-white/10 sm:w-auto" />
                <Link to="/" hash="features" className={cn(buttonVariants({ variant: "outline", size: "xl" }), "group w-full border-white/15 bg-white/[0.035] sm:w-auto")}>Explore features <ArrowRight className="transition-transform group-hover:translate-x-1" /></Link>
              </div>
              <div style={i(4)} className="stagger animate-enter mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-subtle lg:justify-start"><span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-emerald-400" /> Easy to set up</span><span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-emerald-400" /> Built for Discord</span><span className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-emerald-400" /> You stay in control</span></div>
            </div>
            <div className="relative z-10 mx-auto w-full max-w-[610px] px-0 pb-2 pt-2 sm:px-2 sm:pb-8 sm:pt-5 lg:pt-0"><HeroPreview /></div>
          </div>
          <div className="relative border-t border-white/[0.07] bg-black/10">
            <div className={`${section} grid grid-cols-2 gap-4 py-5 text-center sm:grid-cols-4 sm:gap-8`}>
              {[["01", "Moderation"], ["02", "Protection"], ["03", "Community"], ["04", "Music & more"]].map(([n, label]) => <div key={n} className="flex items-center justify-center gap-2.5"><span className="font-mono text-[10px] text-white/25">{n}</span><span className="text-xs font-medium text-white/60">{label}</span></div>)}
            </div>
          </div>
        </section>

        <section id="features" className={`${section} scroll-mt-20 py-20 sm:py-28`}>
          <div data-reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow">The Strangle toolkit</p><h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">Less server chaos.<br /><span className="text-muted-foreground">More community.</span></h2><p className="mt-5 text-base leading-7 text-muted-foreground">Explore the tools in action. Switch between features to see how they work inside Discord.</p></div>
          <div data-reveal className="mt-10 sm:mt-14"><CommandShowcase /></div>
        </section>

        <section id="toolkit" className="relative scroll-mt-20 border-y border-border bg-surface/35">
          <div aria-hidden="true" className="toolkit-glow" />
          <div className={`${section} relative py-20 sm:py-28`}>
            <div data-reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow">And there's more</p><h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">The little things.<br /><span className="text-muted-foreground">Already taken care of.</span></h2></div>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {EXTRAS.map(({ icon: Icon, title, text, tag }, index) => <li key={title} data-reveal style={i(index % 4)}><div className="panel panel-interactive group h-full p-5 sm:p-6"><div className="flex items-center justify-between"><span className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.045] text-white/80 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-violet-300/25 group-hover:bg-violet-300/10 group-hover:text-violet-200"><Icon aria-hidden="true" className="size-[18px]" /></span><span className="font-mono text-[9px] tracking-[0.13em] text-subtle">{tag}</span></div><h3 className="mt-6 text-base font-semibold tracking-normal text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></div></li>)}
            </ul>
          </div>
        </section>

        <section id="setup" className={`${section} scroll-mt-20 py-20 sm:py-28`}>
          <div data-reveal className="mx-auto max-w-2xl text-center"><p className="eyebrow">Up and running</p><h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">Three steps. That's it.</h2><p className="mt-4 text-base leading-7 text-muted-foreground">No complicated setup. Just add Strangle and make it work for your server.</p></div>
          <ol className="mt-12 grid gap-3 md:grid-cols-3">{STEPS.map((step, index) => <li key={step.title} data-reveal style={i(index)} className="setup-step panel relative overflow-hidden p-6 sm:p-7"><span className="font-mono text-xs tracking-widest text-violet-200/65">STEP 0{index + 1}</span><h3 className="mt-7 text-xl font-semibold text-foreground">{step.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p><span aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-2 font-display text-8xl font-semibold text-white/[0.025]">0{index + 1}</span></li>)}</ol>
          <div data-reveal className="panel mt-3 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-7"><div><p className="eyebrow">Your server, your settings</p><h3 className="mt-2 text-xl font-semibold text-foreground">Take control from the dashboard.</h3><p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">See the servers you manage, explore commands and configure the features you use.</p></div><Link to="/dashboard" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "group shrink-0")}>Open dashboard <ArrowRight className="transition-transform group-hover:translate-x-1" /></Link></div>
        </section>

        <section id="faq" className="scroll-mt-20 border-t border-border bg-surface/25">
          <div className={`${section} grid gap-10 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
            <div data-reveal><p className="eyebrow">Need to know</p><h2 className="mt-4 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl">Questions?<br /><span className="text-muted-foreground">We've got you.</span></h2><p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">Find an answer here or ask the built-in helper for a hand.</p><div className="mt-6 flex flex-wrap gap-2"><Button type="button" variant="secondary" onClick={() => setHelperOpen(true)}> <Sparkles className="size-4" /> Ask {BOT_NAME} AI</Button><a href={SUPPORT_URL} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "ghost" })}>Contact support</a></div></div>
            <Accordion data-reveal type="single" collapsible className="panel px-5 sm:px-6">{FAQ.map((item) => <AccordionItem key={item.q} value={item.q} className="border-border last:border-b-0"><AccordionTrigger className="min-h-14 py-5 font-display text-lg font-medium text-foreground hover:no-underline [&>svg]:text-subtle">{item.q}</AccordionTrigger><AccordionContent className="max-w-xl pb-5 text-base leading-7 text-muted-foreground">{item.a}</AccordionContent></AccordionItem>)}</Accordion>
          </div>
        </section>

        <section className={`${section} pb-20 pt-20 sm:pb-28 sm:pt-24`}>
          <div data-reveal className="final-cta relative overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center shadow-2xl sm:py-24"><div aria-hidden="true" className="final-cta-glow" /><div className="relative"><span className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07]"><LogoMark className="size-10 rounded-xl ring-0" /></span><p className="eyebrow mt-6 text-white/45">Make your server better</p><h2 className="mx-auto mt-4 max-w-2xl text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl">Ready to run things<br />a little smoother?</h2><p className="mx-auto mt-4 max-w-md text-base leading-7 text-white/55">Bring your server tools together with Strangle.</p><InviteButton size="xl" className="mt-8" /></div></div>
        </section>
      </main>
      <SiteFooter />
      <StrangleAI open={helperOpen} onOpenChange={setHelperOpen} />
    </div>
  );
}

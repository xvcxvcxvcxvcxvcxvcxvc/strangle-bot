import { Link } from "@tanstack/react-router";

import { Wordmark } from "@/components/site/Logo";
import { SECTIONS } from "@/components/site/SiteHeader";
import { BOT_NAME, INVITE_URL, SUPPORT_URL } from "@/lib/site";

const link = "text-sm text-muted-foreground transition-colors hover:text-foreground";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
            Moderation, protection, music and community tools for Discord servers, in one bot.
          </p>
        </div>
        <nav aria-label="Product" className="flex flex-col items-start gap-3">
          <p className="eyebrow mb-1">Product</p>
          {SECTIONS.map((section) => (
            <Link key={section.hash} to="/" hash={section.hash} className={link}>
              {section.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Manage" className="flex flex-col items-start gap-3">
          <p className="eyebrow mb-1">Manage</p>
          <Link to="/dashboard" className={link}>
            Dashboard
          </Link>
          <a href={INVITE_URL} target="_blank" rel="noreferrer" className={link}>
            Add to Discord
          </a>
          <a href={SUPPORT_URL} target="_blank" rel="noreferrer" className={link}>
            Support
          </a>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-subtle sm:px-8">
          {BOT_NAME} is not affiliated with Discord.
        </p>
      </div>
    </footer>
  );
}

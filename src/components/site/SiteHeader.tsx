import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { InviteButton } from "@/components/site/InviteButton";
import { SiteSoundToggle } from "@/components/site/SiteSoundToggle";
import { Wordmark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BOT_NAME, SUPPORT_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export const SECTIONS = [
  { hash: "features", label: "Features" },
  { hash: "toolkit", label: "Toolkit" },
  { hash: "setup", label: "Setup" },
  { hash: "faq", label: "FAQ" },
] as const;

const navLink =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300",
        scrolled ? "border-border bg-background/85 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-4 px-5 sm:px-8">
        <Link to="/" aria-label={`${BOT_NAME} home`} className="rounded-md">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center justify-center gap-1 md:flex">
          {SECTIONS.map((section) => (
            <Link key={section.hash} to="/" hash={section.hash} className={navLink}>
              {section.label}
            </Link>
          ))}
          <a href={SUPPORT_URL} target="_blank" rel="noreferrer" className={cn(navLink, "inline-flex items-center gap-1")}>
            Support
            <ArrowUpRight aria-hidden="true" className="size-3.5 text-subtle" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </nav>

        <div className="col-start-3 flex items-center gap-2">
          <SiteSoundToggle />
          <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <InviteButton size="sm" className="hidden sm:inline-flex" />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="secondary" size="icon-sm" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-[min(20rem,88vw)] flex-col gap-0 border-border bg-surface p-6">
              <SheetTitle className="font-display text-base">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
              <nav aria-label="Mobile" className="mt-6 flex flex-col">
                {SECTIONS.map((section) => (
                  <Link
                    key={section.hash}
                    to="/"
                    hash={section.hash}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-border py-4 font-display text-xl font-medium text-foreground"
                  >
                    {section.label}
                  </Link>
                ))}
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-border py-4 font-display text-xl font-medium text-foreground"
                >
                  Dashboard
                </Link>
                <a
                  href={SUPPORT_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between py-4 font-display text-xl font-medium text-foreground"
                >
                  Support
                  <ArrowUpRight aria-hidden="true" className="size-4 text-subtle" />
                </a>
              </nav>
              <InviteButton size="lg" className="mt-auto w-full" />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

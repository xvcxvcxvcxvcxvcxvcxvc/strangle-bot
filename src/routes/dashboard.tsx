import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, ChevronRight, CircleHelp, LogOut, Plus, Search, ShieldCheck, ShieldX, Sparkles } from "lucide-react";
import { BOT_AVATAR_URL, BOT_NAME } from "@/lib/site";
import { DiscordIcon } from "@/components/site/Logo";

type Guild = { id: string; name: string; icon: string | null; botInstalled: boolean | null };
type DashboardData = {
  authenticated: boolean;
  user?: { id: string; username: string; global_name?: string | null; avatar?: string | null };
  guilds?: Guild[];
  botStatusConfigured?: boolean;
  error?: string;
};

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function discordAvatar(user: NonNullable<DashboardData["user"]>) {
  if (user.avatar) return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`;
  const index = Number(BigInt(user.id) >> 22n) % 6;
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

function guildIcon(guild: Guild) {
  return guild.icon
    ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128`
    : null;
}

function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/discord/me", { credentials: "same-origin", cache: "no-store" });
      const result = await response.json() as DashboardData;
      setData(result);
    } catch {
      setData({ authenticated: false, error: "Couldn't reach Discord. Check your connection and try again." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const guilds = useMemo(
    () => (data?.guilds ?? []).filter((guild) => guild.name.toLowerCase().includes(query.toLowerCase())),
    [data?.guilds, query],
  );

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/discord/logout", { method: "POST", credentials: "same-origin" });
      setData({ authenticated: false });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_-15%,rgba(255,255,255,0.10),transparent_55%)]" />
      <header className="relative z-10 border-b border-white/[0.08] bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center gap-3">
            <img src={BOT_AVATAR_URL} alt="" className="size-9 rounded-xl ring-1 ring-white/10" />
            <span className="text-lg font-bold tracking-tight">{BOT_NAME.toLowerCase()}<span className="ml-2 text-xs font-medium uppercase tracking-[0.2em] text-zinc-600">dashboard</span></span>
          </a>
          {data?.authenticated && data.user ? (
            <div className="flex items-center gap-3">
              <img src={discordAvatar(data.user)} alt="" className="size-9 rounded-full ring-1 ring-white/15" />
              <span className="hidden text-sm font-medium text-zinc-300 sm:block">{data.user.global_name || data.user.username}</span>
              <button onClick={() => void logout()} disabled={loggingOut} className="ml-1 inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-zinc-400 transition hover:border-white/25 hover:text-white disabled:opacity-50">
                <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          ) : <a href="/" className="text-sm text-zinc-400 transition hover:text-white">Back to site</a>}
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-5 pb-24 pt-14 sm:px-8 sm:pt-20">
        {loading ? (
          <div className="space-y-8">
            <div className="h-9 w-64 animate-pulse rounded-lg bg-white/[0.07]" />
            <div className="h-5 w-96 max-w-full animate-pulse rounded bg-white/[0.05]" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((n) => <div key={n} className="h-52 animate-pulse rounded-3xl border border-white/[0.06] bg-white/[0.025]" />)}</div>
          </div>
        ) : !data?.authenticated ? (
          <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center text-center">
            <div className="mb-7 flex size-20 items-center justify-center rounded-[1.7rem] border border-white/10 bg-white/[0.045] shadow-[0_20px_80px_rgba(255,255,255,0.06)]">
              <DiscordIcon />
            </div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.28em] text-zinc-500">Strangle control center</p>
            <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-5xl">Your servers.<br/><span className="text-zinc-500">Your control.</span></h1>
            <p className="mt-6 max-w-md text-base leading-7 text-zinc-400">Sign in with Discord to see only the servers where you have Administrator permissions. Your Discord password is never shared with Strangle.</p>
            {data?.error === "not-configured" ? (
              <div className="mt-8 max-w-md rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-left text-sm leading-6 text-amber-100/80">
                Discord sign-in is not configured yet. The site owner needs to add the Discord OAuth credentials and callback URL to the hosting secrets.
              </div>
            ) : (
              <a href="/api/discord/login" className="mt-9 inline-flex h-13 items-center gap-3 rounded-2xl bg-white px-7 text-sm font-bold text-black shadow-[0_12px_45px_rgba(255,255,255,0.12)] transition hover:-translate-y-0.5 hover:bg-zinc-200">
                <DiscordIcon /> Continue with Discord <ArrowUpRight size={16}/>
              </a>
            )}
            {data?.error && data.error !== "not-configured" && <p className="mt-5 text-sm text-rose-300">{data.error === "oauth" ? "Discord sign-in didn't complete. Please try again." : data.error}</p>}
            <p className="mt-8 flex items-center gap-2 text-xs text-zinc-600"><ShieldCheck size={14}/> Secure Discord OAuth · No password collection</p>
          </div>
        ) : (
          <>
            <div className="mb-11 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-zinc-500"><Sparkles size={14}/> Control center</p>
                <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-5xl">Choose a server.</h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400">Showing servers where your Discord account has Administrator access. Server permissions are checked by Discord.</p>
              </div>
              <div className="relative w-full lg:max-w-xs">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"/>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a server..." className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/25"/>
              </div>
            </div>

            {!data.guilds?.length ? (
              <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-16 text-center">
                <ShieldX size={30} className="mx-auto text-zinc-600"/>
                <h2 className="mt-5 text-xl font-bold">No admin servers found</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">Your account doesn't currently have Administrator permission in any server. Switch Discord accounts or ask a server owner to grant you access.</p>
              </div>
            ) : guilds.length === 0 ? (
              <p className="rounded-2xl border border-white/[0.07] p-8 text-center text-sm text-zinc-500">No servers match “{query}”.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {guilds.map((guild) => {
                  const icon = guildIcon(guild);
                  const inviteUrl = `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent((window as Window & { STRANGLE_CLIENT_ID?: string }).STRANGLE_CLIENT_ID || "")}&permissions=8&scope=bot%20applications.commands&guild_id=${guild.id}&disable_guild_select=true`;
                  return (
                    <article key={guild.id} className="group relative overflow-hidden rounded-3xl border border-white/[0.085] bg-gradient-to-br from-white/[0.055] to-white/[0.015] p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_24px_80px_rgba(255,255,255,0.045)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {icon ? <img src={icon} alt="" className="size-14 rounded-2xl bg-white/5 object-cover ring-1 ring-white/10"/> : <div className="flex size-14 items-center justify-center rounded-2xl bg-white/[0.07] text-lg font-bold text-zinc-400">{guild.name.slice(0,1).toUpperCase()}</div>}
                          <div className="min-w-0"><h2 className="truncate font-bold text-white">{guild.name}</h2><p className="mt-1 text-xs text-zinc-500">Administrator access</p></div>
                        </div>
                        <span className="rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] p-2 text-emerald-300"><Check size={14}/></span>
                      </div>
                      <div className="mt-7 flex items-center justify-between border-t border-white/[0.07] pt-4">
                        {guild.botInstalled === true ? (
                          <span className="flex items-center gap-2 text-xs font-medium text-emerald-300"><span className="size-1.5 rounded-full bg-emerald-400"/> Strangle added</span>
                        ) : guild.botInstalled === false ? (
                          <span className="flex items-center gap-2 text-xs text-zinc-400"><Plus size={13}/> Bot not added</span>
                        ) : (
                          <span className="flex items-center gap-2 text-xs text-zinc-500"><CircleHelp size={13}/> Bot status unavailable</span>
                        )}
                        {guild.botInstalled === false ? (
                          <a href={inviteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-black transition hover:bg-zinc-200">Add bot <ArrowUpRight size={14}/></a>
                        ) : (
                          <button disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-600" title="Connect the live bot control service to enable server settings">Controls pending <ChevronRight size={14}/></button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {!data.botStatusConfigured && <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-sm leading-6 text-zinc-500"><CircleHelp size={16} className="mr-2 inline-block"/> Bot installation status will appear after the bot token is configured on the server.</div>}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-xs text-zinc-600">
              <span>Only Administrator-authorized servers are listed.</span>
              <button onClick={() => void load()} className="text-zinc-400 transition hover:text-white">Refresh server list</button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

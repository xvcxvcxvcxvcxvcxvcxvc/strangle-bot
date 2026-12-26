import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight, Check, ChevronDown, CircleHelp, Command,
  ExternalLink, LayoutDashboard, LogOut, Search, Server, Shield,
  ShieldAlert, ShieldCheck, Sparkles, X,
} from "lucide-react";
import { BOT_AVATAR_URL, BOT_NAME } from "@/lib/site";
import { DiscordIcon } from "@/components/site/Logo";

type Guild = { id: string; name: string; icon: string | null; botInstalled: boolean | null; inviteUrl: string };
type DashboardData = {
  authenticated: boolean;
  user?: { id: string; username: string; global_name?: string | null; avatar?: string | null };
  guilds?: Guild[];
  botStatusConfigured?: boolean;
  error?: string;
};

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Strangle" }, { name: "description", content: "Manage your Strangle Discord servers." }] }),
  component: Dashboard,
});

function discordAvatar(user: NonNullable<DashboardData["user"]>) {
  if (user.avatar) return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`;
  return `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(user.id) >> 22n) % 6}.png`;
}

function guildIcon(guild: Guild) {
  return guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : null;
}

function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/discord/me", { credentials: "same-origin", cache: "no-store" });
      const result = await response.json() as DashboardData;
      const authError = new URLSearchParams(window.location.search).get("error");
      if (!result.authenticated && authError) result.error = authError;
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
    <main className="strangle-dashboard min-h-screen overflow-hidden bg-[#080809] text-white">
      <div className="dashboard-grain pointer-events-none fixed inset-0" />
      <div className="dashboard-glow pointer-events-none fixed inset-0" />
      <header className="relative z-30 border-b border-white/[0.07] bg-[#09090a]/85 backdrop-blur-2xl">
        <div className="mx-auto flex h-[78px] max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <a href="/" className="group flex items-center gap-3.5">
            <span className="relative">
              <img src={BOT_AVATAR_URL} alt="" className="size-10 rounded-[14px] object-cover ring-1 ring-white/15 transition duration-300 group-hover:scale-105"/>
              <span className="absolute -bottom-1 -right-1 size-2.5 rounded-full border-2 border-[#09090a] bg-emerald-400"/>
            </span>
            <span className="leading-none"><span className="block text-[15px] font-extrabold tracking-[-0.04em]">{BOT_NAME.toLowerCase()}</span><span className="mt-1.5 block text-[9px] font-bold uppercase tracking-[0.24em] text-zinc-600">Control center</span></span>
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-4 py-2 text-[11px] font-medium text-zinc-500 sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(74,222,128,.7)]"/> Discord connection
            <span className="text-zinc-700">·</span> Secure session
          </div>
          {data?.authenticated && data.user ? (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-zinc-200">{data.user.global_name || data.user.username}</p><p className="mt-1 text-[10px] text-zinc-600">Discord account</p></div>
              <img src={discordAvatar(data.user)} alt="" className="size-9 rounded-full ring-2 ring-white/10"/>
              <button onClick={() => void logout()} disabled={loggingOut} aria-label="Sign out" title="Sign out" className="ml-1 grid size-9 place-items-center rounded-xl border border-white/[0.08] text-zinc-500 transition hover:border-white/20 hover:bg-white/[0.05] hover:text-white disabled:opacity-40"><LogOut size={15}/></button>
            </div>
          ) : <a href="/" className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-400 transition hover:border-white/20 hover:text-white">Back to website</a>}
        </div>
      </header>

      {loading ? (
        <section className="relative z-10 mx-auto max-w-[1440px] px-5 py-16 sm:px-8">
          <div className="mb-10 h-3 w-28 animate-pulse rounded bg-white/10"/>
          <div className="mb-4 h-12 w-80 max-w-full animate-pulse rounded-xl bg-white/[0.07]"/>
          <div className="mb-12 h-4 w-96 max-w-full animate-pulse rounded bg-white/[0.04]"/>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map((n)=><div key={n} className="h-56 animate-pulse rounded-[26px] border border-white/[0.06] bg-white/[0.025]"/>)}</div>
        </section>
      ) : !data?.authenticated ? (
        <section className="relative z-10 flex min-h-[calc(100vh-78px)] items-center justify-center px-5 py-16">
          <div className="absolute left-1/2 top-1/2 -z-10 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/[0.055] blur-[120px]"/>
          <div className="w-full max-w-[510px] text-center">
            <div className="mx-auto mb-8 grid size-[92px] place-items-center rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.11] to-white/[0.025] shadow-[0_25px_100px_rgba(0,0,0,.5)]">
              <img src={BOT_AVATAR_URL} alt="Strangle" className="size-[62px] rounded-[19px] object-cover"/>
            </div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-400/15 bg-red-400/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-red-200/80"><ShieldCheck size={12}/> Authorized access only</div>
            <h1 className="text-[clamp(2.8rem,8vw,4.7rem)] font-black leading-[.98] tracking-[-.075em]">Your server.<br/><span className="text-zinc-600">Your rules.</span></h1>
            <p className="mx-auto mt-6 max-w-[390px] text-[14px] leading-7 text-zinc-500">Connect Discord to manage your Strangle servers. Only servers where you have Administrator access will appear here.</p>
            {data?.error === "not-configured" ? (
              <div className="mt-9 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-4 text-left text-sm leading-6 text-amber-100/75">Discord sign-in needs to be configured by the site owner before you can connect.</div>
            ) : (
              <a href="/api/discord/login" className="group mx-auto mt-9 inline-flex h-[54px] items-center gap-3 rounded-2xl bg-white px-7 text-[13px] font-extrabold text-black shadow-[0_12px_50px_rgba(255,255,255,.1)] transition duration-300 hover:-translate-y-1 hover:bg-zinc-200 hover:shadow-[0_18px_60px_rgba(255,255,255,.14)]">
                <DiscordIcon className="size-[19px]"/> Continue with Discord <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
              </a>
            )}
            {data?.error && data.error !== "not-configured" && <p className="mt-5 text-xs text-rose-300">{data.error === "oauth" ? "Discord sign-in didn't complete. Please try again." : data.error}</p>}
            <div className="mt-10 flex items-center justify-center gap-2 text-[10px] text-zinc-700"><Shield size={12}/> OAuth2 authentication <span className="text-zinc-800">/</span> No Discord password access</div>
          </div>
        </section>
      ) : (
        <div className="relative z-10 mx-auto grid max-w-[1440px] lg:grid-cols-[236px_minmax(0,1fr)]">
          <aside className={`fixed inset-y-[78px] left-0 z-20 w-[270px] border-r border-white/[0.06] bg-[#0a0a0b] p-5 transition-transform lg:sticky lg:top-[78px] lg:block lg:h-[calc(100vh-78px)] lg:w-auto lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
            <div className="mb-8 flex items-center justify-between px-2"><span className="text-[9px] font-bold uppercase tracking-[0.24em] text-zinc-700">Workspace</span><button className="text-zinc-600 lg:hidden" onClick={()=>setMobileMenu(false)}><X size={17}/></button></div>
            <div className="space-y-1">
              <a href="#servers" className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.055] px-3.5 py-3 text-[12px] font-semibold text-white"><LayoutDashboard size={15} className="text-zinc-300"/> Overview <span className="ml-auto size-1.5 rounded-full bg-red-400"/></a>
              <a href="#servers" className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[12px] font-medium text-zinc-500 transition hover:bg-white/[0.035] hover:text-zinc-200"><Server size={15}/> My servers</a>
            </div>
            <div className="mb-3 mt-10 px-2 text-[9px] font-bold uppercase tracking-[0.24em] text-zinc-700">Account</div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
              <div className="flex items-center gap-2.5"><img src={discordAvatar(data.user!)} alt="" className="size-8 rounded-full"/><div className="min-w-0"><p className="truncate text-[11px] font-semibold text-zinc-200">{data.user!.global_name || data.user!.username}</p><p className="mt-1 text-[9px] text-zinc-600">Connected with Discord</p></div></div>
              <div className="mt-3 flex items-center gap-2 border-t border-white/[0.06] pt-3 text-[9px] text-emerald-300/80"><span className="size-1.5 rounded-full bg-emerald-400"/> Session active</div>
            </div>
            <div className="absolute bottom-6 left-5 right-5 hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-white/[0.045] to-transparent p-4 lg:block">
              <div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-zinc-300"><ShieldCheck size={13} className="text-emerald-400"/> Permission protected</div>
              <p className="text-[10px] leading-5 text-zinc-600">Server visibility is limited to your Discord Administrator permissions.</p>
            </div>
          </aside>

          <section id="servers" className="min-w-0 px-5 pb-20 pt-9 sm:px-8 sm:pt-12 lg:px-12 lg:pt-14">
            <div className="mb-10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-zinc-600"><span>Workspace</span><span>/</span><span className="text-zinc-300">Overview</span></div>
              <button onClick={()=>void load()} className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-[10px] font-semibold text-zinc-500 transition hover:border-white/20 hover:text-white"><Sparkles size={12}/> Refresh data</button>
            </div>

            <div className="mb-9 flex flex-col justify-between gap-7 xl:flex-row xl:items-end">
              <div>
                <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-red-300/70"><span className="size-1.5 rounded-full bg-red-400"/> Strangle dashboard</p>
                <h1 className="text-[clamp(2.7rem,5vw,4.3rem)] font-black leading-[.98] tracking-[-.075em]">Good to see you<span className="text-zinc-600">.</span></h1>
                <p className="mt-4 text-[13px] leading-6 text-zinc-500">Pick a server to get started. Your access is verified through Discord.</p>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
                <div className="grid size-9 place-items-center rounded-xl bg-white/[0.06] text-zinc-300"><ShieldCheck size={17}/></div>
                <div><p className="text-[11px] font-semibold text-zinc-200">Administrator access</p><p className="mt-1 text-[9px] text-zinc-600">Only authorized servers are shown</p></div>
              </div>
            </div>

            <div className="mb-8 grid gap-3 sm:grid-cols-3">
              <div className="dashboard-stat rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5"><div className="flex items-center justify-between"><span className="text-[10px] font-medium text-zinc-500">Available servers</span><Server size={15} className="text-zinc-600"/></div><div className="mt-3 flex items-end gap-2"><span className="text-3xl font-bold tracking-[-.06em]">{data.guilds?.length ?? 0}</span><span className="mb-1 text-[9px] text-zinc-600">with admin access</span></div></div>
              <div className="dashboard-stat rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5"><div className="flex items-center justify-between"><span className="text-[10px] font-medium text-zinc-500">Strangle installed</span><Check size={15} className="text-emerald-400"/></div><div className="mt-3 flex items-end gap-2"><span className="text-3xl font-bold tracking-[-.06em]">{data.guilds?.filter(g=>g.botInstalled===true).length ?? 0}</span><span className="mb-1 text-[9px] text-zinc-600">connected servers</span></div></div>
              <div className="dashboard-stat rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5"><div className="flex items-center justify-between"><span className="text-[10px] font-medium text-zinc-500">Account status</span><Shield size={15} className="text-emerald-400"/></div><div className="mt-3 flex items-end gap-2"><span className="text-2xl font-bold tracking-[-.05em]">Verified</span><span className="mb-1 text-[9px] text-zinc-600">Discord session</span></div></div>
            </div>

            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div><h2 className="text-xl font-bold tracking-[-.04em]">Your servers</h2><p className="mt-1.5 text-[11px] text-zinc-600">Select a server to continue.</p></div>
              <div className="relative w-full sm:max-w-[270px]"><Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search servers..." className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.025] pl-10 pr-4 text-[11px] text-white outline-none transition placeholder:text-zinc-700 focus:border-white/20 focus:bg-white/[0.04]"/></div>
            </div>

            {!data.guilds?.length ? (
              <div className="rounded-[26px] border border-dashed border-white/[0.12] bg-white/[0.015] px-6 py-16 text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.035]"><ShieldAlert size={22} className="text-zinc-500"/></div>
                <h3 className="mt-5 text-lg font-bold tracking-tight">No administrator servers found</h3>
                <p className="mx-auto mt-2 max-w-sm text-[12px] leading-6 text-zinc-600">There are no servers connected to this Discord account where you currently have Administrator permission.</p>
              </div>
            ) : guilds.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.07] p-10 text-center text-xs text-zinc-600">No servers match “{query}”.</div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {guilds.map((guild,index)=>{
                  const icon=guildIcon(guild);
                  return <article key={guild.id} style={{animationDelay:`${Math.min(index,8)*45}ms`}} className="dashboard-server group relative overflow-hidden rounded-[22px] border border-white/[0.075] bg-gradient-to-br from-[#171719] via-[#111113] to-[#0d0d0e] p-4.5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_24px_70px_rgba(0,0,0,.4)] sm:p-5">
                    <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl transition group-hover:bg-red-400/[0.08]"/>
                    <div className="relative flex items-start gap-3.5">
                      {icon?<img src={icon} alt="" className="size-[54px] rounded-[17px] bg-white/[0.04] object-cover ring-1 ring-white/10"/>:<div className="grid size-[54px] place-items-center rounded-[17px] bg-white/[0.055] text-lg font-bold text-zinc-400 ring-1 ring-white/[0.07]">{guild.name.slice(0,1).toUpperCase()}</div>}
                      <div className="min-w-0 flex-1 pt-1"><h3 className="truncate text-[13px] font-bold text-zinc-100">{guild.name}</h3><p className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.15em] text-zinc-600">Discord server</p></div>
                      <span className="grid size-7 place-items-center rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300"><Check size={13}/></span>
                    </div>
                    <div className="relative mt-6 flex items-center justify-between border-t border-white/[0.065] pt-4">
                      {guild.botInstalled===true?<span className="flex items-center gap-2 text-[10px] font-semibold text-emerald-300/90"><span className="size-1.5 rounded-full bg-emerald-400"/> Strangle installed</span>:guild.botInstalled===false?<span className="flex items-center gap-2 text-[10px] text-zinc-500"><span className="size-1.5 rounded-full bg-zinc-600"/> Not installed yet</span>:<span className="flex items-center gap-2 text-[10px] text-zinc-600"><CircleHelp size={12}/> Status unavailable</span>}
                      {guild.botInstalled===false?<a href={guild.inviteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-[10px] font-extrabold text-black transition hover:bg-zinc-200">Add Strangle <ArrowUpRight size={13}/></a>:<button disabled title="Live bot controls are not connected yet" className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/[0.08] px-3 py-2.5 text-[10px] font-semibold text-zinc-600">Controls soon <ChevronDown size={12}/></button>}
                    </div>
                  </article>
                })}
              </div>
            )}
            <div className="mt-9 flex flex-col gap-3 border-t border-white/[0.06] pt-5 text-[10px] text-zinc-700 sm:flex-row sm:items-center sm:justify-between"><span className="flex items-center gap-2"><ShieldCheck size={12} className="text-emerald-500/70"/> Your server list is filtered by Discord Administrator permissions.</span><a href="https://forms.gle/1kGnHRnArkbK88tF7" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-zinc-400">Need help? Contact support <ExternalLink size={11}/></a></div>
          </section>
        </div>
      )}
      <button aria-label="Open navigation" onClick={()=>setMobileMenu(v=>!v)} className={`fixed bottom-5 right-5 z-30 grid size-12 place-items-center rounded-2xl border border-white/10 bg-[#171719] text-white shadow-xl lg:hidden ${data?.authenticated?"":"hidden"}`}><Command size={17}/></button>
    </main>
  );
}

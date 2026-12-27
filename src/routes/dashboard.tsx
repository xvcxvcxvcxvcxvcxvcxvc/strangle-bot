import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight, Check, CircleHelp, Command,
  ExternalLink, LayoutDashboard, LogOut, Search, Server, Shield,
  ShieldAlert, ShieldCheck, Sparkles, X, UserRound, Copy, RefreshCw,
} from "lucide-react";
import { BOT_AVATAR_URL, BOT_NAME } from "@/lib/site";
import { DiscordIcon } from "@/components/site/Logo";

type Guild = { id: string; name: string; icon: string | null; botInstalled: boolean | null; inviteUrl: string };
type SlashOption = { name: string; description: string; type: number; required?: boolean; options?: SlashOption[]; choices?: { name: string; value: string | number }[]; min_value?: number; max_value?: number; min_length?: number; max_length?: number };
type SlashCommand = { id: string; name: string; description: string; type: number; options: SlashOption[]; default_member_permissions: string | null; nsfw: boolean };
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
  const [lookupId, setLookupId] = useState("");
  const [lookupUser, setLookupUser] = useState<null | { id: string; username: string; displayName: string; discriminator: string | null; avatarUrl: string | null; bannerUrl: string | null; accentColor: number | null; bannerColor: string | null; publicFlags: number; isBot: boolean; isSystem: boolean; servers: { id: string; name: string; iconUrl: string | null; nickname: string | null; roleCount: number; joinedAt: string | null; pending: boolean }[]; serversChecked: number }>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [activeGuild, setActiveGuild] = useState<Guild | null>(null);
  const [commands, setCommands] = useState<SlashCommand[]>([]);
  const [commandsLoading, setCommandsLoading] = useState(false);
  const [commandsError, setCommandsError] = useState("");
  const [commandQuery, setCommandQuery] = useState("");
  const [selectedCommand, setSelectedCommand] = useState<SlashCommand | null>(null);

  const [executionSubcommand, setExecutionSubcommand] = useState("");
  const [executionSubcommandGroup, setExecutionSubcommandGroup] = useState("");
  const [executionValues, setExecutionValues] = useState<Record<string, string | number | boolean>>({});
  const [executionChannelId, setExecutionChannelId] = useState("");
  const [executionLoading, setExecutionLoading] = useState(false);
  const [executionError, setExecutionError] = useState("");
  const [executionResult, setExecutionResult] = useState<{
    command?: string;
    result?: { content?: string; embeds?: { title?: string; description?: string; fields?: { name?: string; value?: string }[] }[] };
    note?: string;
  } | null>(null);


  async function lookupDiscordUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLookupLoading(true);
    setLookupError("");
    setLookupUser(null);
    try {
      const response = await fetch("/api/discord/user-lookup", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: lookupId.trim() }),
      });
      const result = await response.json() as { user?: typeof lookupUser; error?: string };
      if (!response.ok || !result.user) throw new Error(result.error || "Lookup failed.");
      setLookupUser(result.user);
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : "Couldn't look up that user.");
    } finally { setLookupLoading(false); }
  }

  function copyValue(value: string) { void navigator.clipboard?.writeText(value); }

  function chooseCommand(command: SlashCommand) {
    setSelectedCommand(command);
    const group = command.options?.find((option) => option.type === 2);
    const direct = command.options?.find((option) => option.type === 1);
    const first = group?.options?.find((option) => option.type === 1);
    setExecutionSubcommandGroup(group?.name || "");
    setExecutionSubcommand(first?.name || direct?.name || "");
    setExecutionValues({});
    setExecutionChannelId("");
    setExecutionError("");
    setExecutionResult(null);
  }

  const selectedGroupDefinition = selectedCommand?.options?.find((option) => option.type === 2 && option.name === executionSubcommandGroup);
  const selectedSubcommandDefinition = selectedGroupDefinition?.options?.find((option) => option.type === 1 && option.name === executionSubcommand)
    || selectedCommand?.options?.find((option) => option.type === 1 && option.name === executionSubcommand);
  const executionOptionDefinitions = selectedSubcommandDefinition?.options
    || (selectedCommand?.options || []).filter((option) => option.type !== 1 && option.type !== 2);

  function updateExecutionValue(name: string, value: string | number | boolean) {
    setExecutionValues((current) => ({ ...current, [name]: value }));
  }

  function renderExecutionInput(option: SlashOption) {
    const value = executionValues[option.name];
    const baseClass = "mt-2 h-10 w-full rounded-xl border border-white/[0.09] bg-black/30 px-3 text-[11px] text-zinc-100 outline-none placeholder:text-zinc-700 focus:border-white/25";
    if (option.type === 11) {
      return <p className="mt-2 text-[9px] text-amber-300/80">Attachment options need to be run in Discord for now.</p>;
    }
    if (option.choices?.length) {
      return <select className={baseClass} value={value === undefined ? "" : String(value)} onChange={(event) => updateExecutionValue(option.name, option.type === 4 || option.type === 10 ? Number(event.target.value) : event.target.value)}><option value="">Choose {option.name}…</option>{option.choices.map((choice) => <option key={String(choice.value)} value={String(choice.value)}>{choice.name}</option>)}</select>;
    }
    if (option.type === 5) {
      return <select className={baseClass} value={value === undefined ? "" : String(value)} onChange={(event) => updateExecutionValue(option.name, event.target.value === "true")}><option value="">Choose…</option><option value="true">Enabled / Yes</option><option value="false">Disabled / No</option></select>;
    }
    const entityPlaceholder = option.type === 6 ? "Discord user ID" : option.type === 7 ? "Discord channel ID" : option.type === 8 ? "Discord role ID" : option.type === 9 ? "User or role ID" : "";
    return <input className={baseClass} type={option.type === 4 || option.type === 10 ? "number" : "text"} min={option.min_value} max={option.max_value} minLength={option.min_length} maxLength={option.max_length} placeholder={entityPlaceholder || (option.type === 4 || option.type === 10 ? "Enter a number" : "Enter " + option.name)} value={value === undefined ? "" : String(value)} onChange={(event) => updateExecutionValue(option.name, option.type === 4 || option.type === 10 ? (event.target.value === "" ? "" : Number(event.target.value)) : event.target.value)} />;
  }

  async function executeSelectedCommand(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeGuild || !selectedCommand) return;
    setExecutionLoading(true);
    setExecutionError("");
    setExecutionResult(null);
    try {
      const response = await fetch("/api/discord/execute", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guildId: activeGuild.id,
          commandName: selectedCommand.name,
          channelId: executionChannelId.trim() || undefined,
          options: {
            subcommand: executionSubcommand || undefined,
            subcommandGroup: executionSubcommandGroup || undefined,
            values: executionValues,
          },
        }),
      });
      const result = await response.json() as { error?: string; command?: string; result?: { content?: string; embeds?: { title?: string; description?: string; fields?: { name?: string; value?: string }[] }[] }; note?: string };
      if (!response.ok) throw new Error(result.error || "The command could not be executed.");
      setExecutionResult(result);
    } catch (error) {
      setExecutionError(error instanceof Error ? error.message : "The command could not be executed.");
    } finally {
      setExecutionLoading(false);
    }
  }


  async function selectServer(guild: Guild) {
    setActiveGuild(guild);
    setCommands([]);
    setSelectedCommand(null);
    setCommandsError("");
    setCommandsLoading(true);
    window.setTimeout(() => document.getElementById("command-center")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    try {
      const response = await fetch(`/api/discord/commands?guildId=${encodeURIComponent(guild.id)}`, {
        credentials: "same-origin", cache: "no-store",
      });
      const result = await response.json() as { commands?: SlashCommand[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Couldn't load registered commands.");
      setCommands(result.commands ?? []);
    } catch (error) {
      setCommandsError(error instanceof Error ? error.message : "Couldn't load Strangle's commands.");
    } finally {
      setCommandsLoading(false);
    }
  }

  const visibleCommands = useMemo(() => commands.filter((command) =>
    command.name.toLowerCase().includes(commandQuery.toLowerCase()) ||
    command.description.toLowerCase().includes(commandQuery.toLowerCase())
  ), [commands, commandQuery]);

  function optionTypeName(type: number) {
    return ({ 1: "Subcommand", 2: "Group", 3: "Text", 4: "Integer", 5: "Boolean", 6: "User", 7: "Channel", 8: "Role", 9: "Mentionable", 10: "Number", 11: "Attachment" } as Record<number, string>)[type] ?? "Option";
  }

  function renderOptions(options: SlashOption[], depth = 0): React.ReactNode {
    return options.map((option) => (
      <div key={`${depth}-${option.name}`} className={depth ? "ml-4 border-l border-white/[0.08] pl-3" : ""}>
        <div className="flex flex-wrap items-center gap-2 py-2">
          <code className="text-[11px] font-semibold text-zinc-200">{option.name}</code>
          <span className="rounded-md border border-white/[0.08] px-1.5 py-0.5 text-[8px] text-zinc-500">{optionTypeName(option.type)}</span>
          {option.required && <span className="text-[8px] font-bold uppercase tracking-wider text-zinc-400">Required</span>}
        </div>
        {option.description && <p className="pb-2 text-[10px] leading-5 text-zinc-600">{option.description}</p>}
        {option.choices?.length ? <p className="pb-2 text-[9px] text-zinc-500">Choices: {option.choices.map((choice) => choice.name).join(", ")}</p> : null}
        {option.options?.length ? renderOptions(option.options, depth + 1) : null}
      </div>
    ));
  }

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
            <span className="text-[15px] font-extrabold leading-none tracking-[-0.04em]">{BOT_NAME.toLowerCase()}</span>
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
          <div className="absolute left-1/2 top-1/2 -z-10 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.035] blur-[120px]"/>
          <div className="w-full max-w-[510px] text-center">
            <div className="mx-auto mb-8 grid size-[92px] place-items-center rounded-[28px] border border-white/10 bg-gradient-to-br from-white/[0.11] to-white/[0.025] shadow-[0_25px_100px_rgba(0,0,0,.5)]">
              <img src={BOT_AVATAR_URL} alt="Strangle" className="size-[62px] rounded-[19px] object-cover"/>
            </div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300"><ShieldCheck size={12}/> Authorized access only</div>
            <h1 className="text-[clamp(2.8rem,8vw,4.7rem)] font-black leading-[.98] tracking-[-.075em]">Your server.<br/><span className="text-zinc-600">Your rules.</span></h1>
            <p className="mx-auto mt-6 max-w-[390px] text-[14px] leading-7 text-zinc-500">Connect Discord to manage your Strangle servers. Only servers where you have Administrator access will appear here.</p>
            {data?.error === "not-configured" ? (
              <div className="mt-9 rounded-2xl border border-amber-300/15 bg-amber-300/[0.05] p-4 text-left text-sm leading-6 text-amber-100/75">Discord sign-in needs to be configured by the site owner before you can connect.</div>
            ) : (
              <a href="/api/discord/login" className="group mx-auto mt-9 inline-flex h-[54px] items-center gap-3 rounded-2xl bg-white px-7 text-[13px] font-extrabold text-black shadow-[0_12px_50px_rgba(255,255,255,.1)] transition duration-300 hover:-translate-y-1 hover:bg-zinc-200 hover:shadow-[0_18px_60px_rgba(255,255,255,.14)]">
                <DiscordIcon className="size-[19px]"/> Continue with Discord <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
              </a>
            )}
            {data?.error && data.error !== "not-configured" && <p className="mt-5 text-xs text-zinc-400">{data.error === "oauth" ? "Discord sign-in didn't complete. Please try again." : data.error}</p>}
            <div className="mt-10 flex items-center justify-center gap-2 text-[10px] text-zinc-700"><Shield size={12}/> OAuth2 authentication <span className="text-zinc-800">/</span> No Discord password access</div>
          </div>
        </section>
      ) : (
        <div className="relative z-10 mx-auto grid max-w-[1440px] lg:grid-cols-[236px_minmax(0,1fr)]">
          <aside className={`fixed inset-y-[78px] left-0 z-20 w-[270px] border-r border-white/[0.06] bg-[#0a0a0b] p-5 transition-transform lg:sticky lg:top-[78px] lg:block lg:h-[calc(100vh-78px)] lg:w-auto lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
            <div className="mb-8 flex items-center justify-between px-2"><span className="text-[9px] font-bold uppercase tracking-[0.24em] text-zinc-700">Workspace</span><button className="text-zinc-600 lg:hidden" onClick={()=>setMobileMenu(false)}><X size={17}/></button></div>
            <div className="space-y-1">
              <a href="#servers" className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.055] px-3.5 py-3 text-[12px] font-semibold text-white"><LayoutDashboard size={15} className="text-zinc-300"/> Overview <span className="ml-auto size-1.5 rounded-full bg-zinc-400"/></a>
              <a href="#servers" className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[12px] font-medium text-zinc-500 transition hover:bg-white/[0.035] hover:text-zinc-200"><Server size={15}/> My servers</a>
              <a href="#user-lookup" onClick={()=>setMobileMenu(false)} className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[12px] font-medium text-zinc-500 transition hover:bg-white/[0.035] hover:text-zinc-200"><UserRound size={15}/> User lookup</a>\n              <a href="#command-center" onClick={()=>setMobileMenu(false)} className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[12px] font-medium text-zinc-500 transition hover:bg-white/[0.035] hover:text-zinc-200"><Command size={15}/> Command center</a>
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
                <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-zinc-400"><span className="size-1.5 rounded-full bg-zinc-400"/> Strangle dashboard</p>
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

            <section id="user-lookup" className="mb-14 scroll-mt-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-500">Discord tools</p><h2 className="text-xl font-bold tracking-[-.04em]">User lookup</h2><p className="mt-1.5 text-[11px] text-zinc-600">Look up a Discord profile using its numeric user ID.</p></div>
                <div className="hidden items-center gap-2 rounded-full border border-white/[0.07] px-3 py-1.5 text-[9px] text-zinc-500 sm:flex"><ShieldCheck size={11}/> Public profile data</div>
              </div>
              <div className="rounded-[24px] border border-white/[0.08] bg-gradient-to-br from-[#171719] to-[#0d0d0e] p-5 sm:p-7">
                <form onSubmit={(event)=>void lookupDiscordUser(event)} className="flex flex-col gap-3 sm:flex-row">
                  <input value={lookupId} onChange={(event)=>setLookupId(event.target.value)} inputMode="numeric" autoComplete="off" placeholder="Paste Discord user ID..." className="h-12 min-w-0 flex-1 rounded-xl border border-white/[0.09] bg-black/30 px-4 text-[12px] text-white outline-none transition placeholder:text-zinc-700 focus:border-white/25"/>
                  <button type="submit" disabled={lookupLoading || !lookupId.trim()} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[11px] font-extrabold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40">{lookupLoading?<RefreshCw size={14} className="animate-spin"/>:<Search size={14}/>} {lookupLoading?"Looking up...":"Find user"}</button>
                </form>
                <p className="mt-3 text-[9px] leading-5 text-zinc-600">Tip: Enable Developer Mode in Discord, then right-click a user and choose Copy User ID.</p>
                {lookupError && <div role="alert" className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[11px] text-zinc-300">{lookupError}</div>}
                {lookupUser && <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-black/25">
                  <div className="relative h-36 overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-950 sm:h-44">
                    {lookupUser.bannerUrl?<img src={lookupUser.bannerUrl} alt="User profile banner" className="size-full object-cover"/>:<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,.13),transparent_65%)]"/>}
                    <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-white/70">{lookupUser.isBot?"Bot account":"Discord user"}</span>
                  </div>
                  <div className="px-5 pb-5">
                    <div className="-mt-11 flex flex-wrap items-end justify-between gap-3">
                      {lookupUser.avatarUrl?<img src={lookupUser.avatarUrl} alt="User avatar" className="size-[88px] rounded-[25px] border-4 border-[#111113] bg-zinc-900 object-cover"/>:<div className="grid size-[88px] place-items-center rounded-[25px] border-4 border-[#111113] bg-zinc-800 text-2xl font-bold">{lookupUser.username.slice(0,1).toUpperCase()}</div>}
                      <button type="button" onClick={()=>copyValue(lookupUser.id)} className="mb-1 inline-flex items-center gap-2 rounded-lg border border-white/[0.09] px-3 py-2 text-[9px] font-semibold text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"><Copy size={12}/> Copy ID</button>
                    </div>
                    <h3 className="mt-4 text-xl font-bold tracking-tight text-white">{lookupUser.displayName}</h3>
                    <p className="mt-1 text-[11px] text-zinc-500">@{lookupUser.username}{lookupUser.discriminator?"#"+lookupUser.discriminator:""}</p>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"><p className="text-[8px] font-bold uppercase tracking-[0.16em] text-zinc-600">User ID</p><p className="mt-1.5 break-all font-mono text-[10px] text-zinc-300">{lookupUser.id}</p></div>
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"><p className="text-[8px] font-bold uppercase tracking-[0.16em] text-zinc-600">Account created</p><p className="mt-1.5 text-[10px] text-zinc-300">{new Date(Number((BigInt(lookupUser.id)>>22n)+1420070400000n)).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"})}</p></div>
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"><p className="text-[8px] font-bold uppercase tracking-[0.16em] text-zinc-600">Public flags</p><p className="mt-1.5 text-[10px] text-zinc-300">{lookupUser.publicFlags ? lookupUser.publicFlags.toString(2).replace(/0/g,"").length+" public flag(s)" : "No public flags returned"}</p></div>
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3"><p className="text-[8px] font-bold uppercase tracking-[0.16em] text-zinc-600">Profile banner</p><p className="mt-1.5 text-[10px] text-zinc-300">{lookupUser.bannerUrl?"Available":"No banner set"}</p></div>
                    </div>
                    <div className="mt-6 border-t border-white/[0.07] pt-5">
                      <div className="flex items-end justify-between gap-2"><div><h4 className="text-sm font-bold text-white">Shared servers</h4><p className="mt-1 text-[9px] text-zinc-600">Servers you administer where this user is a member.</p></div><span className="text-[9px] text-zinc-500">{lookupUser.servers.length} found / {lookupUser.serversChecked} checked</span></div>
                      {lookupUser.servers.length ? <div className="mt-3 space-y-2">{lookupUser.servers.map(server=><div key={server.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">{server.iconUrl?<img src={server.iconUrl} alt="" className="size-9 rounded-xl object-cover"/>:<div className="grid size-9 place-items-center rounded-xl bg-white/[0.06] text-xs">{server.name.slice(0,1)}</div>}<div className="min-w-0 flex-1"><p className="truncate text-[11px] font-semibold">{server.name}</p><p className="mt-1 text-[9px] text-zinc-600">{server.nickname ? "Nickname: " + server.nickname + " · " : ""}{server.roleCount} role(s){server.pending ? " · Pending" : ""}</p></div>{server.joinedAt?<span className="text-[9px] text-zinc-500">{new Date(server.joinedAt).toLocaleDateString()}</span>:null}</div>)}</div>:<p className="mt-3 rounded-xl border border-dashed border-white/[0.09] p-4 text-center text-[10px] text-zinc-600">No membership matches in the servers checked.</p>}
                    </div>
                    <p className="mt-4 text-[9px] leading-5 text-zinc-600">Discord does not expose a global server list for other users. This only checks servers you administer where Strangle is installed and can access member lists.</p>
                  </div>
                </div>}
              </div>
            </section>

            <section id="command-center" className="mb-14 scroll-mt-8">
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.22em] text-zinc-500">Bot controls</p><h2 className="text-xl font-bold tracking-[-.04em]">Command center</h2><p className="mt-1.5 text-[11px] text-zinc-600">Browse the commands Strangle has actually registered with Discord.</p></div>
                {activeGuild && <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2 text-[10px] text-zinc-400"><Server size={13}/><span className="max-w-[180px] truncate">{activeGuild.name}</span></div>}
              </div>
              <div className="overflow-hidden rounded-[24px] border border-white/[0.08] bg-gradient-to-br from-[#171719] to-[#0d0d0e]">
                {!activeGuild ? (
                  <div className="px-6 py-12 text-center"><div className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.04]"><Command size={19} className="text-zinc-400"/></div><h3 className="mt-4 text-sm font-bold">Choose a server first</h3><p className="mt-2 text-[11px] text-zinc-600">Select “Open command center” on any server where Strangle is installed.</p></div>
                ) : (
                  <div className="grid min-h-[390px] lg:grid-cols-[minmax(230px,.85fr)_minmax(0,1.4fr)]">
                    <div className="border-b border-white/[0.07] p-4 lg:border-b-0 lg:border-r">
                      <div className="relative mb-3"><Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"/><input value={commandQuery} onChange={(event)=>setCommandQuery(event.target.value)} placeholder="Search commands..." className="h-10 w-full rounded-xl border border-white/[0.08] bg-black/25 pl-9 pr-3 text-[10px] text-white outline-none placeholder:text-zinc-700 focus:border-white/20"/></div>
                      <div className="mb-3 flex items-center justify-between px-1"><span className="text-[9px] font-bold uppercase tracking-[.18em] text-zinc-600">Registered commands</span><span className="text-[9px] tabular-nums text-zinc-500">{commands.length}</span></div>
                      {commandsLoading ? <div className="space-y-2">{[1,2,3,4,5].map((n)=><div key={n} className="h-12 animate-pulse rounded-xl bg-white/[0.035]"/>)}</div>
                      : commandsError ? <div role="alert" className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-[10px] leading-5 text-zinc-400">{commandsError}<button onClick={()=>void selectServer(activeGuild)} className="mt-3 flex items-center gap-2 font-semibold text-white"><RefreshCw size={12}/> Try again</button></div>
                      : visibleCommands.length ? <div className="max-h-[440px] space-y-1 overflow-y-auto pr-1">{visibleCommands.map((command)=><button key={command.id} onClick={()=>chooseCommand(command)} className={`w-full rounded-xl border px-3 py-3 text-left transition ${selectedCommand?.id===command.id?"border-white/20 bg-white/[0.075]":"border-transparent hover:border-white/[0.07] hover:bg-white/[0.035]"}`}><div className="flex items-center justify-between gap-2"><code className="text-[11px] font-semibold text-zinc-200">/{command.name}</code><ArrowUpRight size={12} className="text-zinc-600"/></div><p className="mt-1 line-clamp-2 text-[9px] leading-4 text-zinc-600">{command.description || "No description provided."}</p></button>)}</div>
                      : <p className="rounded-xl border border-dashed border-white/[0.08] p-5 text-center text-[10px] text-zinc-600">{commands.length ? "No commands match that search." : "No registered application commands were returned by Discord."}</p>}
                    </div>
                    <div className="p-5 sm:p-6">
                      {selectedCommand ? <div>
                        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="mb-2 text-[9px] font-bold uppercase tracking-[.18em] text-zinc-600">Command details</p><h3 className="font-mono text-xl font-bold text-white">/{selectedCommand.name}</h3></div><span className="rounded-full border border-white/[0.09] px-2.5 py-1 text-[8px] text-zinc-500">{selectedCommand.nsfw?"Age-restricted":"Slash command"}</span></div>
                        <p className="mt-3 text-[11px] leading-6 text-zinc-400">{selectedCommand.description || "No description provided."}</p>
                        <div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>copyValue("/"+selectedCommand.name)} className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-[10px] font-extrabold text-black transition hover:bg-zinc-200"><Copy size={12}/> Copy command name</button><a href={"https://discord.com/channels/"+activeGuild.id} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] px-3.5 py-2.5 text-[10px] font-semibold text-zinc-300 transition hover:bg-white/[0.05]"><ExternalLink size={12}/> Open Discord</a></div>
                        <form onSubmit={executeSelectedCommand} className="mt-6 space-y-4 border-t border-white/[0.07] pt-5">
                          <div><h4 className="text-[9px] font-bold uppercase tracking-[.18em] text-zinc-500">Run command in this server</h4><p className="mt-1 text-[10px] leading-5 text-zinc-600">Strangle will run the same command handler used by Discord, with your server permissions checked again.</p></div>
                          {selectedCommand.options?.some((option)=>option.type===2) && <label className="block text-[10px] text-zinc-400">Command group<select className="mt-2 h-10 w-full rounded-xl border border-white/[0.09] bg-black/30 px-3 text-[11px] text-white" value={executionSubcommandGroup} onChange={(event)=>{const group=selectedCommand.options?.find((option)=>option.type===2&&option.name===event.target.value);setExecutionSubcommandGroup(event.target.value);setExecutionSubcommand(group?.options?.find((option)=>option.type===1)?.name||"");setExecutionValues({});}}>{selectedCommand.options?.filter((option)=>option.type===2).map((option)=><option key={option.name} value={option.name}>{option.name}</option>)}</select></label>}
                          {selectedCommand.options?.some((option)=>option.type===1||option.type===2) && <label className="block text-[10px] text-zinc-400">Subcommand<select className="mt-2 h-10 w-full rounded-xl border border-white/[0.09] bg-black/30 px-3 text-[11px] text-white" value={executionSubcommand} onChange={(event)=>{setExecutionSubcommand(event.target.value);setExecutionValues({});}}>{(selectedGroupDefinition?.options||selectedCommand.options?.filter((option)=>option.type===1)||[]).map((option)=><option key={option.name} value={option.name}>{option.name}</option>)}</select></label>}
                          {executionOptionDefinitions.length>0 ? <div className="grid gap-3 sm:grid-cols-2">{executionOptionDefinitions.map((option)=><label key={option.name} className="block min-w-0 text-[10px] text-zinc-400"><span className="flex items-center gap-2">{option.name}{option.required&&<span className="text-[8px] font-bold uppercase text-amber-300">Required</span>}</span>{option.description&&<span className="mt-1 block text-[9px] leading-4 text-zinc-600">{option.description}</span>}{renderExecutionInput(option)}</label>)}</div>:<p className="rounded-xl border border-dashed border-white/[0.08] p-4 text-[10px] text-zinc-500">This command has no additional options.</p>}
                          <label className="block text-[10px] text-zinc-400">Send the command response to channel (optional)<input className="mt-2 h-10 w-full rounded-xl border border-white/[0.09] bg-black/30 px-3 text-[11px] text-white outline-none placeholder:text-zinc-700 focus:border-white/25" value={executionChannelId} onChange={(event)=>setExecutionChannelId(event.target.value)} placeholder="Channel ID — leave blank to use the server's system channel"/></label>
                          {executionError&&<p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-[10px] leading-5 text-red-200">{executionError}</p>}
                          <button type="submit" disabled={executionLoading} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-[10px] font-extrabold text-black transition hover:bg-zinc-200 disabled:cursor-wait disabled:opacity-50">{executionLoading?<RefreshCw size={12} className="animate-spin"/>:<Command size={12}/>} {executionLoading?"Running command…":"Execute command"}</button>
                        </form>
                        {executionResult&&<div className="mt-4 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.045] p-4"><p className="text-[9px] font-bold uppercase tracking-[.18em] text-emerald-300">Command executed</p><p className="mt-1 text-[10px] text-zinc-300">{executionResult.command}</p>{executionResult.result?.content&&<p className="mt-3 whitespace-pre-wrap text-[11px] leading-5 text-zinc-200">{executionResult.result.content}</p>}{executionResult.result?.embeds?.map((embed,index)=><div key={index} className="mt-3 rounded-xl border border-white/[0.08] bg-black/20 p-3">{embed.title&&<p className="text-[11px] font-bold text-white">{embed.title}</p>}{embed.description&&<p className="mt-2 whitespace-pre-wrap text-[10px] leading-5 text-zinc-300">{embed.description}</p>}{embed.fields?.map((field,fieldIndex)=><div key={fieldIndex} className="mt-2"><p className="text-[9px] font-bold text-zinc-400">{field.name}</p><p className="mt-1 whitespace-pre-wrap text-[10px] text-zinc-300">{field.value}</p></div>)}</div>)}{executionResult.note&&<p className="mt-2 text-[9px] leading-5 text-zinc-500">{executionResult.note}</p>}</div>}
                        <div className="mt-5 border-t border-white/[0.07] pt-5"><h4 className="mb-2 text-[9px] font-bold uppercase tracking-[.18em] text-zinc-600">Registered command schema</h4>{selectedCommand.options?.length?<div className="divide-y divide-white/[0.05]">{renderOptions(selectedCommand.options)}</div>:<p className="text-[10px] text-zinc-600">No options.</p>}</div>
                        </div> : <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center"><div className="grid size-12 place-items-center rounded-2xl border border-white/[0.08] bg-white/[0.035]"><Command size={18} className="text-zinc-500"/></div><h3 className="mt-4 text-sm font-bold text-zinc-300">Select a command</h3><p className="mt-2 max-w-xs text-[10px] leading-5 text-zinc-600">Its description, required options, choices, and argument types will appear here.</p></div>}
                    </div>
                  </div>
                )}
              </div>
            </section>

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
                    <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl transition group-hover:bg-zinc-400/[0.08]"/>
                    <div className="relative flex items-start gap-3.5">
                      {icon?<img src={icon} alt="" className="size-[54px] rounded-[17px] bg-white/[0.04] object-cover ring-1 ring-white/10"/>:<div className="grid size-[54px] place-items-center rounded-[17px] bg-white/[0.055] text-lg font-bold text-zinc-400 ring-1 ring-white/[0.07]">{guild.name.slice(0,1).toUpperCase()}</div>}
                      <div className="min-w-0 flex-1 pt-1"><h3 className="truncate text-[13px] font-bold text-zinc-100">{guild.name}</h3><p className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.15em] text-zinc-600">Discord server</p></div>
                      <span className="grid size-7 place-items-center rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300"><Check size={13}/></span>
                    </div>
                    <div className="relative mt-6 flex items-center justify-between border-t border-white/[0.065] pt-4">
                      {guild.botInstalled===true?<span className="flex items-center gap-2 text-[10px] font-semibold text-emerald-300/90"><span className="size-1.5 rounded-full bg-emerald-400"/> Strangle installed</span>:guild.botInstalled===false?<span className="flex items-center gap-2 text-[10px] text-zinc-500"><span className="size-1.5 rounded-full bg-zinc-600"/> Not installed yet</span>:<span className="flex items-center gap-2 text-[10px] text-zinc-600"><CircleHelp size={12}/> Status unavailable</span>}
                      {guild.botInstalled===false?<a href={guild.inviteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-[10px] font-extrabold text-black transition hover:bg-zinc-200">Add Strangle <ArrowUpRight size={13}/></a>:<button onClick={()=>void selectServer(guild)} className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-[10px] font-extrabold text-black transition hover:bg-zinc-200">Open command center <ArrowUpRight size={13}/></button>}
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

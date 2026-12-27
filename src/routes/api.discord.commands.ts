import { createFileRoute } from "@tanstack/react-router";
import { DISCORD_API, readSession } from "../lib/discord-auth.server";

type DiscordGuild = { id: string; owner: boolean; permissions: string };
type DiscordCommand = {
  id: string;
  name: string;
  description: string;
  type?: number;
  options?: unknown[];
  default_member_permissions?: string | null;
  nsfw?: boolean;
};

const noStore = { "Cache-Control": "no-store" };

export const Route = createFileRoute("/api/discord/commands")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const session = await readSession(request);
        if (!session) return Response.json({ error: "Sign in with Discord to continue." }, { status: 401, headers: noStore });

        const guildId = new URL(request.url).searchParams.get("guildId") ?? "";
        if (!/^\d{17,20}$/.test(guildId)) {
          return Response.json({ error: "Choose a valid Discord server." }, { status: 400, headers: noStore });
        }

        const botToken = process.env["DISCORD_BOT_TOKEN"];
        const clientId = process.env["DISCORD_CLIENT_ID"];
        if (!botToken || !clientId) {
          return Response.json({ error: "Command browsing is not configured yet. Add DISCORD_BOT_TOKEN and DISCORD_CLIENT_ID to the site secrets." }, { status: 503, headers: noStore });
        }

        try {
          const userGuildsResponse = await fetch(`${DISCORD_API}/users/@me/guilds?with_counts=false`, {
            headers: { Authorization: `Bearer ${session.accessToken}` },
            signal: AbortSignal.timeout(10000),
          });
          if (userGuildsResponse.status === 401) return Response.json({ error: "Your Discord session expired. Sign in again." }, { status: 401, headers: noStore });
          if (!userGuildsResponse.ok) return Response.json({ error: "Discord couldn't verify your server permissions. Try again." }, { status: 502, headers: noStore });

          const userGuilds = await userGuildsResponse.json() as DiscordGuild[];
          const guild = userGuilds.find((item) => item.id === guildId);
          if (!guild || (!guild.owner && (BigInt(guild.permissions) & 8n) !== 8n)) {
            return Response.json({ error: "You need Administrator permission in this server to view its commands." }, { status: 403, headers: noStore });
          }

          const botHeaders = { Authorization: `Bot ${botToken}` };
          const botGuildResponse = await fetch(`${DISCORD_API}/guilds/${guildId}`, {
            headers: botHeaders,
            signal: AbortSignal.timeout(10000),
          });
          if (botGuildResponse.status === 401 || botGuildResponse.status === 403 || botGuildResponse.status === 404) {
            return Response.json({ error: "Strangle isn't installed in this server, or the bot token cannot access it." }, { status: 404, headers: noStore });
          }
          if (!botGuildResponse.ok) return Response.json({ error: "Discord couldn't verify Strangle's server connection." }, { status: 502, headers: noStore });

          const [globalResponse, guildResponse] = await Promise.all([
            fetch(`${DISCORD_API}/applications/${clientId}/commands`, { headers: botHeaders, signal: AbortSignal.timeout(10000) }),
            fetch(`${DISCORD_API}/applications/${clientId}/guilds/${guildId}/commands`, { headers: botHeaders, signal: AbortSignal.timeout(10000) }),
          ]);
          if (!globalResponse.ok || !guildResponse.ok) {
            console.error("Discord command listing failed", { globalStatus: globalResponse.status, guildStatus: guildResponse.status });
            return Response.json({ error: "Discord couldn't load Strangle's registered commands. Check that DISCORD_CLIENT_ID matches the bot application." }, { status: 502, headers: noStore });
          }

          const globalCommands = await globalResponse.json() as DiscordCommand[];
          const guildCommands = await guildResponse.json() as DiscordCommand[];
          const byKey = new Map<string, DiscordCommand>();
          for (const command of [...globalCommands, ...guildCommands]) {
            byKey.set(`${command.type ?? 1}:${command.name}`, command);
          }
          const commands = [...byKey.values()]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(({ id, name, description, type, options, default_member_permissions, nsfw }) => ({
              id, name, description, type: type ?? 1, options: options ?? [],
              default_member_permissions: default_member_permissions ?? null, nsfw: Boolean(nsfw),
            }));

          return Response.json({ guildId, commands, count: commands.length }, { headers: noStore });
        } catch (error) {
          console.error("Discord command browser failed:", error);
          return Response.json({ error: "Couldn't reach Discord to load commands. Please try again." }, { status: 502, headers: noStore });
        }
      },
    },
  },
});

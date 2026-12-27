import { createFileRoute } from "@tanstack/react-router";
import { clearSessionCookie, DISCORD_API, readSession } from "../lib/discord-auth.server";
import { BOT_CLIENT_ID } from "../lib/site";

type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
};

export const Route = createFileRoute("/api/discord/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const headers = new Headers({ "Cache-Control": "no-store" });
        const session = await readSession(request);
        if (!session) {
          headers.append("Set-Cookie", clearSessionCookie());
          return Response.json({ authenticated: false }, { status: 401, headers });
        }

        try {
          const response = await fetch(`${DISCORD_API}/users/@me/guilds?with_counts=false`, {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          });
          if (response.status === 401) {
            headers.append("Set-Cookie", clearSessionCookie());
            return Response.json({ authenticated: false }, { status: 401, headers });
          }
          if (!response.ok) {
            return Response.json({ error: "Discord could not load your servers. Try again." }, { status: 502, headers });
          }

          const allGuilds = await response.json() as DiscordGuild[];
          const adminGuilds = allGuilds.filter((guild) => guild.owner || (BigInt(guild.permissions) & 8n) === 8n);

          const botToken = process.env["DISCORD_BOT_TOKEN"];
          const guilds = await Promise.all(adminGuilds.map(async (guild) => {
            let botInstalled: boolean | null = null;
            if (botToken) {
              try {
                const botCheck = await fetch(`${DISCORD_API}/guilds/${guild.id}`, {
                  headers: { Authorization: `Bot ${botToken}` },
                });
                botInstalled = botCheck.ok;
              } catch {
                botInstalled = null;
              }
            }
            return {
              id: guild.id,
              name: guild.name,
              icon: guild.icon,
              botInstalled,
              inviteUrl: `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(process.env["DISCORD_CLIENT_ID"] || BOT_CLIENT_ID)}&permissions=8&integration_type=0&scope=applications.commands%20bot&guild_id=${guild.id}&disable_guild_select=true`,
            };
          }));

          return Response.json({
            authenticated: true,
            user: session.user,
            guilds,
            botStatusConfigured: Boolean(botToken),
          }, { headers });
        } catch (error) {
          console.error("Discord dashboard data failed:", error);
          return Response.json({ error: "Couldn't load your Discord servers right now." }, { status: 502, headers });
        }
      },
    },
  },
});

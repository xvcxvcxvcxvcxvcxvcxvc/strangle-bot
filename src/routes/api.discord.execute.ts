import { createFileRoute } from "@tanstack/react-router";
import { DISCORD_API, readSession } from "../lib/discord-auth.server";

type DiscordGuild = { id: string; owner: boolean; permissions: string };
const noStore = { "Cache-Control": "no-store" };

export const Route = createFileRoute("/api/discord/execute")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const session = await readSession(request);
        if (!session) return Response.json({ error: "Sign in with Discord to run commands." }, { status: 401, headers: noStore });

        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return Response.json({ error: "This request origin is not allowed." }, { status: 403, headers: noStore });
        }

        const botApiUrl = process.env["STRANGLE_BOT_API_URL"];
        const dashboardSecret = process.env["DASHBOARD_API_SECRET"];
        if (!botApiUrl || !dashboardSecret) {
          return Response.json({ error: "Dashboard execution is not configured yet. Add STRANGLE_BOT_API_URL and DASHBOARD_API_SECRET to the website's server-side secrets." }, { status: 503, headers: noStore });
        }

        let apiUrl: URL;
        try {
          apiUrl = new URL(botApiUrl);
          if (apiUrl.protocol !== "https:" || apiUrl.username || apiUrl.password) throw new Error("Invalid API URL");
          apiUrl.pathname = apiUrl.pathname.replace(/\/$/, "") + "/v1/commands/execute";
          apiUrl.search = "";
          apiUrl.hash = "";
        } catch {
          return Response.json({ error: "STRANGLE_BOT_API_URL must be the HTTPS Railway domain for the bot service." }, { status: 503, headers: noStore });
        }

        let body: { guildId?: string; commandName?: string; options?: Record<string, unknown>; channelId?: string };
        try {
          const raw = await request.text();
          if (raw.length > 32_000) return Response.json({ error: "Command request is too large." }, { status: 413, headers: noStore });
          body = JSON.parse(raw);
        } catch {
          return Response.json({ error: "Send valid command data." }, { status: 400, headers: noStore });
        }

        const guildId = String(body.guildId || "");
        const commandName = String(body.commandName || "");
        const channelId = body.channelId ? String(body.channelId) : undefined;
        if (!/^\d{17,20}$/.test(guildId) || !/^[a-z0-9_-]{1,32}$/i.test(commandName) ||
            (channelId && !/^\d{17,20}$/.test(channelId)) ||
            !body.options || typeof body.options !== "object" || Array.isArray(body.options)) {
          return Response.json({ error: "Choose a valid server and command, then complete its options." }, { status: 400, headers: noStore });
        }

        try {
          const guildResponse = await fetch(\`\${DISCORD_API}/users/@me/guilds?with_counts=false\`, {
            headers: { Authorization: \`Bearer \${session.accessToken}\` },
            signal: AbortSignal.timeout(10000),
          });
          if (guildResponse.status === 401) return Response.json({ error: "Your Discord session expired. Sign in again." }, { status: 401, headers: noStore });
          if (!guildResponse.ok) return Response.json({ error: "Discord couldn't verify your server permissions." }, { status: 502, headers: noStore });
          const guilds = await guildResponse.json() as DiscordGuild[];
          const guild = guilds.find((item) => item.id === guildId);
          if (!guild || (!guild.owner && (BigInt(guild.permissions) & 8n) !== 8n)) {
            return Response.json({ error: "Administrator permission is required in this server." }, { status: 403, headers: noStore });
          }

          const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
              Authorization: \`Bearer \${dashboardSecret}\`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              guildId,
              userId: session.user.id,
              commandName,
              options: body.options,
              channelId,
            }),
            signal: AbortSignal.timeout(30000),
          });
          const result = await response.json().catch(() => ({})) as { error?: string; [key: string]: unknown };
          if (!response.ok) {
            return Response.json({ error: result.error || "Strangle couldn't execute that command." }, { status: response.status, headers: noStore });
          }
          return Response.json(result, { headers: noStore });
        } catch (error) {
          console.error("Dashboard command execution proxy failed:", error);
          return Response.json({ error: "Couldn't reach the Strangle bot service. Check its Railway deployment and public domain." }, { status: 502, headers: noStore });
        }
      },
    },
  },
});

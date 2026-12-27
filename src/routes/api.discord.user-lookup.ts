import { createFileRoute } from "@tanstack/react-router";
import { DISCORD_API, readSession } from "../lib/discord-auth.server";

type DiscordGuild = { id: string; name: string; icon: string | null; owner: boolean; permissions: string };
type GuildMember = { nick?: string | null; roles?: string[]; joined_at?: string | null; pending?: boolean };

type DiscordUser = {
  id: string;
  username: string;
  global_name?: string | null;
  discriminator?: string;
  avatar?: string | null;
  banner?: string | null;
  accent_color?: number | null;
  banner_color?: string | null;
  public_flags?: number;
  bot?: boolean;
  system?: boolean;
};

const lookupBuckets = new Map<string, { count: number; resetAt: number }>();

function assetUrl(userId: string, hash: string | null | undefined, kind: "avatars" | "banners") {
  if (!hash) return null;
  const extension = hash.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/${kind}/${userId}/${hash}.${extension}?size=1024`;
}

export const Route = createFileRoute("/api/discord/user-lookup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const headers = new Headers({ "Cache-Control": "no-store" });
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return Response.json({ error: "This request is not allowed." }, { status: 403, headers });
        }
        const session = await readSession(request);
        if (!session) return Response.json({ error: "Sign in with Discord to use User Lookup." }, { status: 401, headers });

        const now = Date.now();
        const bucket = lookupBuckets.get(session.user.id);
        if (!bucket || now >= bucket.resetAt) {
          lookupBuckets.set(session.user.id, { count: 1, resetAt: now + 60_000 });
        } else if (bucket.count >= 20) {
          return Response.json({ error: "You've reached the lookup limit. Wait a minute and try again." }, { status: 429, headers });
        } else {
          bucket.count += 1;
        }
        if (lookupBuckets.size > 2000) {
          for (const [key, value] of lookupBuckets) {
            if (now >= value.resetAt) lookupBuckets.delete(key);
          }
        }

        const contentLength = Number(request.headers.get("content-length") ?? 0);
        if (contentLength > 1024) {
          return Response.json({ error: "Request is too large." }, { status: 413, headers });
        }

        const botToken = process.env["DISCORD_BOT_TOKEN"];
        if (!botToken) return Response.json({ error: "User Lookup is not configured yet. Add DISCORD_BOT_TOKEN to the website's server secrets." }, { status: 503, headers });

        let body: { userId?: unknown };
        try { body = await request.json() as { userId?: unknown }; }
        catch { return Response.json({ error: "Enter a valid Discord user ID." }, { status: 400, headers }); }

        const userId = typeof body.userId === "string" ? body.userId.trim() : "";
        if (!/^\d{17,20}$/.test(userId)) {
          return Response.json({ error: "That doesn't look like a valid Discord user ID. Paste the numeric ID." }, { status: 400, headers });
        }

        try {
          const [response, guildResponse] = await Promise.all([
            fetch(`${DISCORD_API}/users/${userId}`, {
              headers: { Authorization: `Bot ${botToken}` }, signal: AbortSignal.timeout(10000),
            }),
            fetch(`${DISCORD_API}/users/@me/guilds?with_counts=false`, {
              headers: { Authorization: `Bearer ${session.accessToken}` }, signal: AbortSignal.timeout(10000),
            }),
          ]);
          if (response.status === 404) return Response.json({ error: "No Discord user was found for that ID." }, { status: 404, headers });
          if (response.status === 401 || response.status === 403) return Response.json({ error: "Discord rejected the bot credentials. Check the server-side DISCORD_BOT_TOKEN." }, { status: 502, headers });
          if (!response.ok) return Response.json({ error: "Discord couldn't complete the lookup. Try again in a moment." }, { status: 502, headers });
          if (guildResponse.status === 401) return Response.json({ error: "Your Discord session expired. Sign in again." }, { status: 401, headers });
          if (!guildResponse.ok) return Response.json({ error: "Couldn't read the servers available to your Discord account." }, { status: 502, headers });

          const user = await response.json() as DiscordUser;
          const guilds = await guildResponse.json() as DiscordGuild[];
          const adminGuilds = guilds.filter(guild => guild.owner || (BigInt(guild.permissions) & 8n) === 8n);
          const matches = await Promise.all(adminGuilds.map(async guild => {
            try {
              const memberResponse = await fetch(`${DISCORD_API}/guilds/${guild.id}/members/${userId}`, {
                headers: { Authorization: `Bot ${botToken}` }, signal: AbortSignal.timeout(8000),
              });
              if (!memberResponse.ok) return null;
              const member = await memberResponse.json() as GuildMember;
              return {
                id: guild.id, name: guild.name,
                iconUrl: guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : null,
                nickname: member.nick ?? null, roleCount: member.roles?.length ?? 0,
                joinedAt: member.joined_at ?? null, pending: member.pending ?? false,
              };
            } catch { return null; }
          }));
          return Response.json({
            user: {
              id: user.id, username: user.username, displayName: user.global_name ?? user.username,
              discriminator: user.discriminator && user.discriminator !== "0" ? user.discriminator : null,
              avatarUrl: assetUrl(user.id, user.avatar, "avatars"),
              bannerUrl: assetUrl(user.id, user.banner, "banners"),
              accentColor: user.accent_color ?? null, bannerColor: user.banner_color ?? null,
              publicFlags: user.public_flags ?? 0, isBot: user.bot ?? false, isSystem: user.system ?? false,
              servers: matches.filter((item): item is NonNullable<typeof item> => item !== null),
              serversChecked: adminGuilds.length,
            },
          }, { headers });
        } catch (error) {          console.error("Discord user lookup failed:", error);
          return Response.json({ error: "Couldn't reach Discord right now. Try again." }, { status: 502, headers });
        }
      },
    },
  },
});
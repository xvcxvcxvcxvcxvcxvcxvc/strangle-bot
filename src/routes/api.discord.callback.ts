import { createFileRoute } from "@tanstack/react-router";
import {
  clearStateCookie,
  discordConfig,
  getStateCookie,
  sessionCookie,
  sealSession,
  type DiscordSession,
} from "../lib/discord-auth.server";

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
};

type DiscordUser = {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
};

export const Route = createFileRoute("/api/discord/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const returnedState = url.searchParams.get("state");
        const expectedState = getStateCookie(request);

        if (!code || !returnedState || !expectedState || returnedState !== expectedState) {
          return Response.redirect(new URL("/dashboard?error=oauth", url.origin), 303);
        }

        try {
          const config = discordConfig();
          const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              client_id: config.clientId,
              client_secret: config.clientSecret,
              grant_type: "authorization_code",
              code,
              redirect_uri: config.redirectUri,
            }),
          });

          if (!tokenResponse.ok) {
            console.error("Discord OAuth token exchange failed:", tokenResponse.status);
            return Response.redirect(new URL("/dashboard?error=oauth", url.origin), 303);
          }

          const tokens = await tokenResponse.json() as TokenResponse;
          const userResponse = await fetch("https://discord.com/api/v10/users/@me", {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
          });
          if (!userResponse.ok) {
            return Response.redirect(new URL("/dashboard?error=oauth", url.origin), 303);
          }

          const user = await userResponse.json() as DiscordUser;
          const session: DiscordSession = {
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            expiresAt: Date.now() + tokens.expires_in * 1000 - 60_000,
            user: { id: user.id, username: user.username, global_name: user.global_name ?? null, avatar: user.avatar ?? null },
          };
          const encrypted = await sealSession(session);

          const headers = new Headers({
            Location: new URL("/dashboard", url.origin).toString(),
            "Cache-Control": "no-store",
          });
          headers.append("Set-Cookie", sessionCookie(encrypted));
          headers.append("Set-Cookie", clearStateCookie());
          return new Response(null, { status: 302, headers });
        } catch (error) {
          console.error("Discord OAuth callback failed:", error);
          return Response.redirect(new URL("/dashboard?error=oauth", url.origin), 303);
        }
      },
    },
  },
});

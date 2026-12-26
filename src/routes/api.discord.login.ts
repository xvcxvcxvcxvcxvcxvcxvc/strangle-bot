import { createFileRoute } from "@tanstack/react-router";
import { discordConfig, stateCookie } from "../lib/discord-auth.server";

export const Route = createFileRoute("/api/discord/login")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const { clientId, redirectUri } = discordConfig();
          const state = crypto.randomUUID();
          const authorize = new URL("https://discord.com/oauth2/authorize");
          authorize.searchParams.set("client_id", clientId);
          authorize.searchParams.set("redirect_uri", redirectUri);
          authorize.searchParams.set("response_type", "code");
          authorize.searchParams.set("scope", "identify guilds");
          authorize.searchParams.set("state", state);
          return new Response(null, {
            status: 302,
            headers: {
              Location: authorize.toString(),
              "Set-Cookie": stateCookie(state),
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          console.error("Discord login is not configured:", error);
          return Response.redirect(new URL("/dashboard?error=not-configured", request.url), 303);
        }
      },
    },
  },
});

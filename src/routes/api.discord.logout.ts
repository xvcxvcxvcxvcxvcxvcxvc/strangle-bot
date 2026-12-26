import { createFileRoute } from "@tanstack/react-router";
import { clearSessionCookie } from "../lib/discord-auth.server";

export const Route = createFileRoute("/api/discord/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return Response.json({ error: "Request not allowed." }, { status: 403 });
        }
        return Response.json({ ok: true }, {
          headers: {
            "Set-Cookie": clearSessionCookie(),
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});

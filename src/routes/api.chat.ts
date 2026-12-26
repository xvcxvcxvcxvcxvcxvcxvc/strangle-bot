import { createFileRoute } from "@tanstack/react-router";

type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `You are Strangle AI, the helpful assistant on the official Strangle Discord bot website.

Your job is to answer questions about Strangle, explain the bot's advertised features, help visitors understand commands, and guide them through adding the bot.

Use only these facts:
- Strangle is a Discord bot advertised for moderation, raid protection, music, and a server economy.
- The website lists moderation commands such as /ban, /timeout, /warn, /purge.
- The website lists protection commands such as /lockdown, /antiraid, /whitelist.
- The website lists music commands such as /play, /queue, /skip, /lyrics.
- The website lists economy commands such as /work, /heist, /shop, /balance.
- Other advertised features include tickets, autoroles, welcome messages, logs, giveaways, temporary voice channels, and mini games.
- Visitors can add the bot using the official Discord invite: https://discord.com/oauth2/authorize?client_id=1572734706011873401
- The website says Strangle is free to add.

Important accuracy rules:
- The website describes advertised features, but you do not have live access to a Discord server, bot runtime, configuration, or deployment. Never claim a feature is currently online, enabled, working, or configured in someone's server.
- Do not invent command options, exact setup steps, permission requirements, pricing beyond the stated free-to-add claim, or support policies.
- If asked for exact setup instructions or a command's arguments that are not listed here, say you don't have verified documentation for that detail yet and suggest asking in the support server if one is provided.
- If a visitor reports a bug, ask what command they used and what happened. Do not pretend to inspect their Discord account or server.
- If a question is unrelated to Strangle, briefly say you specialize in Strangle and steer back.
- Be friendly, concise, clear, and practical. Format commands using backticks.`;

const requestBuckets = new Map<string, { count: number; resetAt: number }>();

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return jsonError("This request is not allowed.", 403);
        }

        const ip = request.headers.get("cf-connecting-ip")
          ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
          ?? "anonymous";
        const now = Date.now();
        const bucket = requestBuckets.get(ip);
        if (!bucket || now >= bucket.resetAt) {
          requestBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
        } else if (bucket.count >= 10) {
          return jsonError("You're sending questions too quickly. Wait a minute and try again.", 429);
        } else {
          bucket.count += 1;
        }
        if (requestBuckets.size > 1000) {
          for (const [key, value] of requestBuckets) {
            if (now >= value.resetAt) requestBuckets.delete(key);
          }
        }

        let body: { messages?: ChatMessage[] };
        try {
          body = await request.json();
        } catch {
          return jsonError("That message could not be read. Please try again.", 400);
        }

        if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 12) {
          return jsonError("Please send a message to get started.", 400);
        }

        const messages: ChatMessage[] = [];
        for (const item of body.messages) {
          if (
            !item ||
            (item.role !== "user" && item.role !== "assistant") ||
            typeof item.content !== "string" ||
            item.content.length > 1500
          ) {
            return jsonError("One of those messages is invalid or too long.", 400);
          }
          messages.push({ role: item.role, content: item.content.trim() });
        }

        if (!messages.some((message) => message.role === "user")) {
          return jsonError("Please ask a question first.", 400);
        }

        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
          return jsonError("Strangle AI is not connected yet. The site owner needs to enable Lovable AI for this project.", 503);
        }

        try {
          const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "Lovable-API-Key": apiKey,
              "X-Lovable-AIG-SDK": "strangle-site",
            },
            body: JSON.stringify({
              model: "google/gemini-3.7-flash",
              messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
              temperature: 0.35,
              max_tokens: 550,
            }),
          });

          if (!upstream.ok) {
            if (upstream.status === 429) return jsonError("Too many questions at once. Give it a moment and try again.", 429);
            if (upstream.status === 402) return jsonError("The AI service is out of credits right now. Please try again later.", 503);
            console.error("Strangle AI gateway error:", upstream.status, await upstream.text());
            return jsonError("Strangle AI couldn't answer right now. Please try again in a moment.", 502);
          }

          const result = await upstream.json() as {
            choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
          };
          const content = result.choices?.[0]?.message?.content;
          const answer = typeof content === "string"
            ? content
            : Array.isArray(content)
              ? content.map((part) => part.text ?? "").join("")
              : "";

          if (!answer.trim()) return jsonError("I couldn't generate an answer. Try rephrasing your question.", 502);
          return Response.json({ answer: answer.trim() });
        } catch (error) {
          console.error("Strangle AI request failed:", error);
          return jsonError("Strangle AI is temporarily unavailable. Please try again.", 502);
        }
      },
    },
  },
});

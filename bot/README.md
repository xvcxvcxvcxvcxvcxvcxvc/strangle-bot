# Strangle Discord bot

This is a standalone Discord bot service. It lives in this repository but runs separately from the Strangle website.

## Included commands

- `/setup` — initialize a separate configuration for the current server (Manage Server required).
- `/status` — view the current server's Strangle setup.
- `/welcome channel message` — configure a welcome message (Manage Server required).
- `/welcome-disable` — disable welcome messages (Manage Server required).

Welcome message placeholders:

- `{user}` — mention the new member.
- `{server}` — server name.

Each server's settings are stored independently in `DATA_DIR/guilds.json`. When the bot leaves a server, that server's saved configuration is deleted.

## Run locally

Requires Node.js 20.11 or newer.

1. Copy `.env.example` to `.env`.
2. Fill in `DISCORD_BOT_TOKEN` and `DISCORD_CLIENT_ID`.
3. In the Discord Developer Portal, enable **Server Members Intent** under Bot -> Privileged Gateway Intents. This is needed for welcome messages.
4. Install and register commands:

```bash
npm install
npm run deploy-commands
npm start
```

For faster testing, set `DISCORD_GUILD_ID` to a test server ID before running `npm run deploy-commands`. Without it, commands are registered globally and may take a while to appear.

## Invite the bot

In Developer Portal -> OAuth2 -> URL Generator, select these scopes:

- `bot`
- `applications.commands`

Grant only the permissions needed for the features enabled:

- View Channels
- Send Messages

Open the generated URL and add Strangle to your server. Server administrators should run `/setup`.

## Deploy on Render

The repository includes a `render.yaml` blueprint. In Render, create a Blueprint from this repository and provide:

- `DISCORD_BOT_TOKEN` — the bot token (secret).
- `DISCORD_CLIENT_ID` — the application's ID.

The blueprint mounts a persistent disk at `/var/data`, so per-server settings survive restarts and redeploys. Do not put real tokens in GitHub, source files, screenshots, or chat messages. If a token is exposed, reset it in the Discord Developer Portal immediately.

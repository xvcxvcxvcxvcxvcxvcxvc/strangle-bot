# Discord dashboard setup

The Discord dashboard uses OAuth2 Authorization Code flow. OAuth tokens are encrypted in an HttpOnly, Secure, SameSite=Lax cookie and are never sent to browser JavaScript.

## Required hosting secrets

Add these in the Lovable project's Secrets settings (never commit them):

- `DISCORD_CLIENT_ID`: the Discord application ID for Strangle.
- `DISCORD_CLIENT_SECRET`: the OAuth2 client secret from Discord Developer Portal.
- `DISCORD_REDIRECT_URI`: the exact public callback URL, for example `https://strangle-bot.lovable.app/api/discord/callback`.
- `STRANGLE_SESSION_SECRET`: a random secret with at least 32 characters.

Optional:

- `DISCORD_BOT_TOKEN`: the bot token, used server-side only to check whether Strangle is already in each admin's server. Never put this value in a `VITE_*` variable or browser code.

Generate a session secret with a password manager or a secure random generator. Do not reuse the Discord client secret.

## Discord Developer Portal

1. Open the Strangle application in the Discord Developer Portal.
2. Under OAuth2, add the exact value of `DISCORD_REDIRECT_URI` to Redirects and save.
3. Copy the Application ID and Client Secret into the matching Lovable secrets.
4. The website requests only `identify` and `guilds` for sign-in and server discovery.
5. The bot invite is scoped to the selected server and is only offered for servers where the signed-in user has Administrator permission.

## Current boundary

The dashboard login and administrator-only server discovery are implemented. Server configuration controls are intentionally not shown as working yet: they need a secure bridge to the actual running Strangle bot, plus bot-side permission checks for every setting change. The optional bot token enables installation-status checks; it does not itself implement configuration commands.

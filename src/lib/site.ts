// Site-wide values for the Strangle bot. Change them here, not in the pages.
export const BOT_NAME = "Strangle";

export const BOT_AVATAR_URL =
  "https://cdn.discordapp.com/avatars/1586416910030078096/305c59d2692e7fa473ee2177c70e01c5.png?size=1024";

/** The bot's picture at a size that fits where it is shown, so small logos stay light. */
export function botAvatarUrl(size: 64 | 128 | 256 | 512) {
  return BOT_AVATAR_URL.replace(/size=\d+/, `size=${size}`);
}

export const BOT_CLIENT_ID = "1586437672610832524";

export const INVITE_URL = `https://discord.com/oauth2/authorize?client_id=${BOT_CLIENT_ID}&permissions=8&integration_type=0&scope=applications.commands+bot`;

export const SUPPORT_URL = "https://forms.gle/1kGnHRnArkbK88tF7";

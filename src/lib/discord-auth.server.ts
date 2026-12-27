const DISCORD_API = "https://discord.com/api/v10";
const SESSION_COOKIE = "strangle_session";
const STATE_COOKIE = "strangle_oauth_state";

export type DiscordSession = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: { id: string; username: string; global_name?: string | null; avatar?: string | null };
};

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing server secret: ${name}`);
  return value;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function sessionKey(): Promise<CryptoKey> {
  const secret = env("STRANGLE_SESSION_SECRET");
  if (secret.length < 32) throw new Error("STRANGLE_SESSION_SECRET must be at least 32 characters.");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function sealSession(session: DiscordSession): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await sessionKey(),
    new TextEncoder().encode(JSON.stringify(session)),
  );
  return `${toBase64Url(iv)}.${toBase64Url(new Uint8Array(encrypted))}`;
}

export async function readSession(request: Request): Promise<DiscordSession | null> {
  const value = getCookie(request, SESSION_COOKIE);
  if (!value) return null;
  try {
    const [ivPart, dataPart] = value.split(".");
    if (!ivPart || !dataPart) return null;
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64Url(ivPart) },
      await sessionKey(),
      fromBase64Url(dataPart),
    );
    const session = JSON.parse(new TextDecoder().decode(decrypted)) as DiscordSession;
    if (!session.accessToken || !session.user?.id || session.expiresAt <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function getCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const entry = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : null;
}

export function cookieOptions(maxAge: number): string {
  return `Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function sessionCookie(value: string): string {
  return `${SESSION_COOKIE}=${value}; ${cookieOptions(60 * 60 * 24 * 6)}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; ${cookieOptions(0)}`;
}

export function stateCookie(value: string): string {
  return `${STATE_COOKIE}=${value}; ${cookieOptions(600)}`;
}

export function clearStateCookie(): string {
  return `${STATE_COOKIE}=; ${cookieOptions(0)}`;
}

export function getStateCookie(request: Request): string | null {
  return getCookie(request, STATE_COOKIE);
}

export function discordConfig() {
  return {
    clientId: env("DISCORD_CLIENT_ID"),
    clientSecret: env("DISCORD_CLIENT_SECRET"),
    redirectUri: env("DISCORD_REDIRECT_URI"),
  };
}

export { DISCORD_API };

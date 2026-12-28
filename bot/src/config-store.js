import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDirectory = process.env.DATA_DIR || path.resolve(process.cwd(), "data");
const dataFile = path.join(dataDirectory, "guilds.json");

const defaults = {
  setupAt: null,
  setupBy: null,
  welcomeEnabled: false,
  welcomeChannelId: null,
  welcomeMessage: "Welcome {user} to **{server}**!",
};

let guilds = {};
let writeQueue = Promise.resolve();

async function persist() {
  const snapshot = JSON.stringify(guilds, null, 2);
  const temporaryFile = `${dataFile}.tmp`;

  writeQueue = writeQueue.then(async () => {
    await writeFile(temporaryFile, snapshot, "utf8");
    await rename(temporaryFile, dataFile);
  });

  return writeQueue;
}

export async function initializeStore() {
  await mkdir(dataDirectory, { recursive: true });

  try {
    const contents = await readFile(dataFile, "utf8");
    const parsed = JSON.parse(contents);
    guilds = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    guilds = {};
    await persist();
  }
}

export function getGuildConfig(guildId) {
  return { ...defaults, ...(guilds[guildId] || {}) };
}

export async function ensureGuild(guildId) {
  if (!guilds[guildId]) {
    guilds[guildId] = { ...defaults };
    await persist();
  }

  return getGuildConfig(guildId);
}

export async function updateGuildConfig(guildId, updates) {
  const current = getGuildConfig(guildId);
  guilds[guildId] = { ...current, ...updates };
  await persist();
  return getGuildConfig(guildId);
}

export async function removeGuild(guildId) {
  if (!Object.hasOwn(guilds, guildId)) return;
  delete guilds[guildId];
  await persist();
}

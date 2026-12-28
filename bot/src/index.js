import {
  Client,
  Events,
  GatewayIntentBits,
  PermissionFlagsBits,
} from "discord.js";
import {
  ensureGuild,
  getGuildConfig,
  initializeStore,
  removeGuild,
  updateGuildConfig,
} from "./config-store.js";
import { canManageServer, commands } from "./commands.js";
import { renderWelcomeMessage } from "./messages.js";

const token = process.env.DISCORD_BOT_TOKEN;

if (!token) {
  console.error("Missing DISCORD_BOT_TOKEN. Add it to the bot host's environment variables.");
  process.exit(1);
}

await initializeStore();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`Strangle is online as ${readyClient.user.tag}`);
  console.log(`Connected to ${readyClient.guilds.cache.size} server(s).`);

  // Register slash commands automatically whenever the bot starts.
  // Set DISCORD_GUILD_ID on the host for instant test-server updates;
  // otherwise commands are registered globally and may take time to appear.
  try {
    const guildId = process.env.DISCORD_GUILD_ID;
    await readyClient.application.commands.set(commands, guildId || undefined);
    console.log(
      `Registered ${commands.length} slash command(s) ${guildId ? `for test server ${guildId}` : "globally"}.`,
    );
  } catch (error) {
    console.error("Could not register slash commands:", error);
  }
});

client.on(Events.GuildCreate, async (guild) => {
  try {
    await ensureGuild(guild.id);
    console.log(`Joined server: ${guild.name} (${guild.id})`);
  } catch (error) {
    console.error("Could not initialize joined server:", error);
  }
});

client.on(Events.GuildDelete, async (guild) => {
  try {
    await removeGuild(guild.id);
    console.log(`Left server: ${guild.id}; removed its saved configuration.`);
  } catch (error) {
    console.error("Could not remove departed server configuration:", error);
  }
});

client.on(Events.GuildMemberAdd, async (member) => {
  try {
    const config = getGuildConfig(member.guild.id);
    if (!config.welcomeEnabled || !config.welcomeChannelId) return;

    const channel = await member.guild.channels.fetch(config.welcomeChannelId);
    if (!channel?.isTextBased() || !channel.isSendable()) return;

    const botMember = member.guild.members.me;
    if (
      botMember &&
      !channel.permissionsFor(botMember)?.has(PermissionFlagsBits.SendMessages)
    ) {
      return;
    }

    await channel.send({
      content: renderWelcomeMessage(config.welcomeMessage, member),
      allowedMentions: {
        parse: [],
        users: [member.id],
        roles: [],
        repliedUser: false,
      },
    });
  } catch (error) {
    console.error(`Welcome message failed in server ${member.guild.id}:`, error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || !interaction.inGuild()) return;

  try {
    // Acknowledge immediately so Discord does not time out while channel operations run.
    await interaction.deferReply({ ephemeral: true });

    if (interaction.commandName === "status") {
      const config = getGuildConfig(interaction.guildId);
      const welcomeStatus = config.welcomeEnabled
        ? `Enabled in <#${config.welcomeChannelId}>`
        : "Disabled";

      await interaction.editReply({
        content: [
          "**Strangle status**",
          `• Server: **${interaction.guild.name}**`,
          `• Setup: ${config.setupAt ? "Complete" : "Not completed — run /setup"}`,
          `• Welcome messages: ${welcomeStatus}`,
        ].join("\n"),
        ephemeral: true,
      });
      return;
    }

    if (!canManageServer(interaction)) {
      await interaction.editReply({
        content: "You need the **Manage Server** permission to change Strangle settings.",
        ephemeral: true,
      });
      return;
    }

    if (interaction.commandName === "say") {
      const message = interaction.options.getString("message", true);
      await interaction.channel.send({
        content: message,
        allowedMentions: { parse: [], repliedUser: false },
      });
      await interaction.editReply({
        content: "Message sent.",
        ephemeral: true,
      });
      return;
    }

    if (interaction.commandName === "setup") {
      const config = await ensureGuild(interaction.guildId);
      if (!config.setupAt) {
        await updateGuildConfig(interaction.guildId, {
          setupAt: new Date().toISOString(),
          setupBy: interaction.user.id,
        });
      }

      await interaction.editReply({
        content: [
          "**Strangle is set up.**",
          "Your server now has its own saved configuration.",
          "",
          "• Use /status to view the current setup.",
          "• Use /welcome to choose a welcome channel and message.",
          "• Use /welcome-disable to turn welcome messages off.",
        ].join("\n"),
        ephemeral: true,
      });
      return;
    }

    if (interaction.commandName === "welcome") {
      const config = getGuildConfig(interaction.guildId);
      if (!config.setupAt) {
        await interaction.editReply({
          content: "Run **/setup** first so Strangle can initialize this server.",
          ephemeral: true,
        });
        return;
      }

      const channel = interaction.options.getChannel("channel", true);
      const message = interaction.options.getString("message", true);

      await updateGuildConfig(interaction.guildId, {
        welcomeEnabled: true,
        welcomeChannelId: channel.id,
        welcomeMessage: message,
      });

      await interaction.editReply({
        content: `Welcome messages are now enabled in ${channel}. Preview: ${message.replaceAll("{user}", interaction.user.toString()).replaceAll("{server}", interaction.guild.name)}`,
        ephemeral: true,
        allowedMentions: { parse: [], users: [interaction.user.id] },
      });
      return;
    }

    if (interaction.commandName === "welcome-disable") {
      await updateGuildConfig(interaction.guildId, {
        welcomeEnabled: false,
      });

      await interaction.editReply({
        content: "Welcome messages are now disabled for this server.",
        ephemeral: true,
      });
    }
  } catch (error) {
    console.error("Slash command failed:", error);

    const response = {
      content: "Something went wrong while handling that command. Please try again.",
      ephemeral: true,
    };

    await interaction.editReply(response).catch(() => {});
  }
});

client.on(Events.Error, (error) => {
  console.error("Discord client error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

await client.login(token);

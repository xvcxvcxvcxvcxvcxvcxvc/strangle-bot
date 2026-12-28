import {
  ChannelType,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from "discord.js";

export const commands = [
  new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Initialize Strangle for this server."),
  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Show Strangle's status in this server."),
  new SlashCommandBuilder()
    .setName("say")
    .setDescription("Make Strangle send a message in this channel.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((option) =>
      option
        .setName("message")
        .setDescription("The message Strangle should send.")
        .setMaxLength(2000)
        .setRequired(true),
    ),
  new SlashCommandBuilder()
    .setName("welcome")
    .setDescription("Configure the server welcome message.")
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("Text channel where new members should be welcomed.")
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("message")
        .setDescription("Use {user} for the member and {server} for the server name.")
        .setMaxLength(1000)
        .setRequired(true),
    ),
  new SlashCommandBuilder()
    .setName("welcome-disable")
    .setDescription("Turn off welcome messages for this server."),
].map((command) => command.toJSON());

export function canManageServer(interaction) {
  return Boolean(
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild),
  );
}

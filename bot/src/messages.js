export function renderWelcomeMessage(template, member) {
  return template
    .replaceAll("{user}", member.toString())
    .replaceAll("{server}", member.guild.name);
}

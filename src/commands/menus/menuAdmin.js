import { PREFIX } from '../../config.js';
import { isAdmin, isOwner } from '../../functions/permissions.js';
import { getFotoMenu, filtrarMenuVIP } from './utils.js';

export async function executeMenuAdmin(ctx) {
  const { reply, sender, groupMetadata } = ctx;

  if (!isAdmin(sender, groupMetadata) && !isOwner(sender)) {
    return reply('❌ Apenas administradores podem ver este menu.');
  }

  let menuText = `╭━━━〔 🛡️ 𝗠𝗘𝗡𝗨 𝗔𝗗𝗠𝗜𝗡 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 👮 𝗠𝗢𝗗𝗘𝗥𝗔𝗖̧𝗔̃𝗢 𖹭\n` +
    `│  ╰┈➤ ⬆️ ${PREFIX}promover @user\n` +
    `│  ╰┈➤ ⬇️ ${PREFIX}rebaixar @user\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}apagar (resp msg)\n` +
    `│  ╰┈➤ 📢 ${PREFIX}todos <msg>\n` +
    `│  ╰┈➤ 👻 ${PREFIX}hidetag <msg>\n` +
    `│  ╰┈➤ 🔨 ${PREFIX}ban @user\n` +
    `│  ╰┈➤ 🔇 ${PREFIX}mute @user\n` +
    `│  ╰┈➤ 🔊 ${PREFIX}desmute @user\n` +
    `│  ╰┈➤ 📣 ${PREFIX}admins\n` +
    `│  ╰┈➤ 🔓 ${PREFIX}abrir / 🔒 ${PREFIX}fechar\n` +
    `│\n` +
    `│  𖹭 ⚠️ 𝗔𝗗𝗩𝗘𝗥𝗧𝗘̂𝗡𝗖𝗜𝗔𝗦 𖹭\n` +
    `│  ╰┈➤ ⚠️ ${PREFIX}advertir @user\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}rmwarn @user\n` +
    `│  ╰┈➤ 🧹 ${PREFIX}limparwarns @user\n` +
    `│  ╰┈➤ 📋 ${PREFIX}warns @user\n` +
    `│  ╰┈➤ 📜 ${PREFIX}listarwarns\n` +
    `│\n` +
    `│  𖹭 🛡️ 𝗣𝗥𝗢𝗧𝗘𝗖̧𝗔̃𝗢  𖹭\n` +
    `│  ╰┈➤ 🚫 ${PREFIX}antispam on/off\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}antimidia\n` +
    `│  ╰┈➤ ⛔ ${PREFIX}blacklist\n` +
    `│  ╰┈➤ 🚫 ${PREFIX}antipalavrao\n` +
    `│  ╰┈➤ 🕵️ ${PREFIX}antifake\n` +
    `│  ╰┈➤ 🔗 ${PREFIX}antilink\n` +
    `│  ╰┈➤ 📞 ${PREFIX}anticall\n` +
    `│  ╰┈➤ 🤖 ${PREFIX}antibot\n` +
    `│  ╰┈➤ 💸 ${PREFIX}antipayment\n` +
    `│\n` +
    `│  𖹭 🔁 𝗔𝗨𝗧𝗢𝗠𝗔𝗖̧𝗔̃𝗢 𖹭\n` +
    `│  ╰┈➤ 🚪 ${PREFIX}despedida on/off\n` +
    `│  ╰┈➤ ✏️ ${PREFIX}setdespedida\n` +
    `│  ╰┈➤ 🔍 ${PREFIX}addfiltro\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}delfiltro\n` +
    `│  ╰┈➤ 📋 ${PREFIX}filtros\n` +
    `│  ╰┈➤ 🏷️ ${PREFIX}antimarcacao\n` +
    `│\n` +
    `│  𖹭 ⚙️ 𝗚𝗘𝗦𝗧𝗔̃𝗢  𖹭\n` +
    `│  ╰┈➤ ⏰ ${PREFIX}autofechar\n` +
    `│  ╰┈➤ 📊 ${PREFIX}atividade\n` +
    `│  ╰┈➤ 💤 ${PREFIX}inativos\n` +
    `│  ╰┈➤ 🧹 ${PREFIX}rminativos\n` +
    `│  ╰┈➤ 📜 ${PREFIX}setregras\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}delregras\n` +
    `│\n` +
    `│  𖹭 ⚙️ 𝗖𝗢𝗡𝗙𝗜𝗚𝗨𝗥𝗔𝗖̧𝗢̃𝗘𝗦 𖹭\n` +
    `│  ╰┈➤ ✏️ ${PREFIX}setnomegp\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}setfotogp\n` +
    `│  ╰┈➤ 👑 ${PREFIX}botadm\n` +
    `│  ╰┈➤ 📈 ${PREFIX}levelmsg\n` +
    `│\n` +
    `│  𖹭 🧠 𝗠𝗢𝗗𝗢 𝗜𝗔 𖹭\n` +
    `│  ╰┈➤ 🧠 ${PREFIX}modoia 1\n` +
    `│  ╰┈➤ ⚙️ ${PREFIX}modoia 2\n` +
    `│  ╰┈➤ 🛑 ${PREFIX}modoia off\n` +
    `│\n` +
    `│  𖹭 🎉 𝗕𝗘𝗠-𝗩𝗜𝗡𝗗𝗢 𖹭\n` +
    `│  ╰┈➤ 🎉 ${PREFIX}bemvindo\n` +
    `│  ╰┈➤ ✏️ ${PREFIX}setlegenda\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}setfotobv\n` +
    `│\n` +
    `│  𖹭 🤝 𝗣𝗔𝗥𝗖𝗘𝗥𝗜𝗔 𖹭\n` +
    `│  ╰┈➤ 🤝 ${PREFIX}modoparceria\n` +
    `│  ╰┈➤ ➕ ${PREFIX}addparceria\n` +
    `│  ╰┈➤ ➖ ${PREFIX}delparceria\n` +
    `│  ╰┈➤ 📋 ${PREFIX}lista-parceria\n` +
    `│\n` +
    `│  𖹭 🎁 𝗦𝗢𝗥𝗧𝗘𝗜𝗢 𖹭\n` +
    `│  ╰┈➤ 🎁 ${PREFIX}sorteio\n` +
    `│  ╰┈➤ 🎟️ ${PREFIX}sorteio entrar\n` +
    `│  ╰┈➤ 🎯 ${PREFIX}sorteio sortear\n` +
    `│\n` +
    `╰━━━〔 🛡️ Painel de Controle 〕━━━╯`;

  menuText = filtrarMenuVIP(menuText);

  const foto = getFotoMenu('admin');
  if (foto) return reply(menuText, { image: foto });
  return reply(menuText);
}

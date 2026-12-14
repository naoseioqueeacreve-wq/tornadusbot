import { PREFIX } from '../../config.js';
import { isOwner } from '../../functions/permissions.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuOwner(ctx) {
  const { reply, sender, client, jid, msg } = ctx;

  if (!isOwner(sender)) {
    return reply('❌ Acesso negado. Este menu é exclusivo para o dono do bot.');
  }

  let menuText = `╭━━━〔 👑 𝗠𝗘𝗡𝗨 𝗗𝗢𝗡𝗢 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 ⚙️ 𝗖𝗢𝗡𝗧𝗥𝗢𝗟𝗘 𝗗𝗢 𝗕𝗢𝗧 𖹭\n` +
    `│  ╰┈➤ 🗣️ ${PREFIX}say <txt>\n` +
    `│  ╰┈➤ 🔄 ${PREFIX}reiniciar\n` +
    `│  ╰┈➤ 🚫 ${PREFIX}botoff\n` +
    `│  ╰┈➤ ✅ ${PREFIX}boton\n` +
    `│  ╰┈➤ 🚀 ${PREFIX}atualizacao\n` +
    `│\n` +
    `│  𖹭 💰 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔 𖹭\n` +
    `│  ╰┈➤ 💸 ${PREFIX}addcoins @user <v>\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}rmcoins @user <v>\n` +
    `│  ╰┈➤ ⚠️ ${PREFIX}resetcoins\n` +
    `│\n` +
    `│  𖹭 ⚙️ 𝗖𝗢𝗡𝗙𝗜𝗚𝗨𝗥𝗔𝗖̧𝗢̃𝗘𝗦 𖹭\n` +
    `│  ╰┈➤ 📝 ${PREFIX}addcmd <nome> <resp>\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}delcmd <nome>\n` +
    `│  ╰┈➤ 🕵️ ${PREFIX}antipv on/off\n` +
    `│  ╰┈➤ ⏱️ ${PREFIX}setdelay <segundos>\n` +
    `│  ╰┈➤ 🛡️ ${PREFIX}antiflood on/off\n` +
    `│\n` +
    `│  𖹭 💎 𝗩𝗜𝗣 𖹭\n` +
    `│  ╰┈➤ ➕ ${PREFIX}addvip @user\n` +
    `│  ╰┈➤ ➕ ${PREFIX}addcmdvip <cmd>\n` +
    `│  ╰┈➤ ➖ ${PREFIX}rmcmdvip <cmd>\n` +
    `│\n` +
    `│  𖹭 🏢 𝗔𝗟𝗨𝗚𝗨𝗘𝗟 𖹭\n` +
    `│  ╰┈➤ 🔐 ${PREFIX}aluguelglobal\n` +
    `│  ╰┈➤ 🏠 ${PREFIX}aluguel\n` +
    `│  ╰┈➤ 📋 ${PREFIX}listar_alugueis\n` +
    `│\n` +
    `│  𖹭 🚪 𝗚𝗥𝗨𝗣𝗢𝗦 𖹭\n` +
    `│  ╰┈➤ 🚪 ${PREFIX}entrar <link>\n` +
    `│  ╰┈➤ 🚪 ${PREFIX}sair\n` +
    `│  ╰┈➤ ☢️ ${PREFIX}nuke\n` +
    `│\n` +
    `╰━━━〔 👑 Poder Absoluto 〕━━━╯`;

  const botoes = gerarBotoesAleatorios('menudono');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('dono');
    if (foto) return reply(menuText, { image: foto });
    return reply(menuText);
  }
  }

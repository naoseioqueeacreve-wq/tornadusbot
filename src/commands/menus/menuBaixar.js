import { PREFIX } from '../../config.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, filtrarMenuVIP, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuBaixar(ctx) {
  const { reply, client, jid, msg } = ctx;

  let menuText = `╭━━━〔 📥 𝗠𝗘𝗡𝗨 𝗕𝗔𝗜𝗫𝗔𝗥 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 🎵 𝗬𝗢𝗨𝗧𝗨𝗕𝗘 𖹭\n` +
    `│  ╰┈➤ 🎵 ${PREFIX}ytmp3 <link>\n` +
    `│  ╰┈➤ 🎥 ${PREFIX}ytmp4 <link>\n` +
    `│  ╰┈➤ 🎬 ${PREFIX}play-video <busca>\n` +
    `│  ╰┈➤ ▶️ ${PREFIX}play <busca>\n` +
    `│\n` +
    `│  𖹭 🔍 𝗣𝗘𝗦𝗤𝗨𝗜𝗦𝗔𝗦 𖹭\n` +
    `│  ╰┈➤ 📌 ${PREFIX}pinterest <busca>\n` +
    `│  ╰┈➤ 🐾 ${PREFIX}animal\n` +
    `│\n` +
    `│  𖹭 👻 𝗦𝗡𝗔𝗣𝗖𝗛𝗔𝗧 𖹭\n` +
    `│  ╰┈➤ 👻 ${PREFIX}snapchat <link>\n` +
    `│\n` +
    `│  𖹭 📂 𝗚𝗢𝗢𝗚𝗟𝗘 𝗗𝗥𝗜𝗩𝗘 𖹭\n` +
    `│  ╰┈➤ 📂 ${PREFIX}gdrive <link>\n` +
    `│\n` +
    `│  𖹭 🟠 𝗥𝗘𝗗𝗗𝗜𝗧 𖹭\n` +
    `│  ╰┈➤ 🟠 ${PREFIX}reddit <link>\n` +
    `│\n` +
    `│  ⚠️ Todos precisam de link!\n` +
    `│\n` +
    `╰━━━〔 📥 Downloads 〕━━━╯`;

  menuText = filtrarMenuVIP(menuText);

  const botoes = gerarBotoesAleatorios('menubaixar');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('baixar');
    if (foto) return reply(menuText, { image: foto });
    return reply(menuText);
  }
}

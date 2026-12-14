import { PREFIX } from '../../config.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuCidade(ctx) {
  const { reply, sender, client, jid, msg } = ctx;

  let menuText = `╭━━━〔 🏙️ 𝗠𝗘𝗡𝗨 𝗖𝗜𝗗𝗔𝗗𝗘 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 🏙️ 𝗚𝗘𝗥𝗘𝗡𝗖𝗜𝗔𝗥 𖹭\n` +
    `│  ╰┈➤ 🏙️ ${PREFIX}cidade\n` +
    `│  ╰┈➤ 🏪 ${PREFIX}lojacidade\n` +
    `│  ╰┈➤ 💵 ${PREFIX}coletarimpostos\n` +
    `│  ╰┈➤ 🏆 ${PREFIX}rankingcidade\n` +
    `│\n` +
    `│  𖹭 🏗️ 𝗖𝗢𝗡𝗦𝗧𝗥𝗨𝗜𝗥 𖹭\n` +
    `│  ╰┈➤ 🏗️ ${PREFIX}criarcidade\n` +
    `│\n` +
    `╰━━━〔 🏙️ Sistema de Cidades 🏙️ 〕━━━╯`;

  const botoes = gerarBotoesAleatorios('menucidade');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', mencoes: [sender], botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('cidade');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

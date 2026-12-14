import { PREFIX } from '../../config.js';
import { isOwner } from '../../functions/permissions.js';
import { isVIP, getVIPCommands, getVipExpiracao } from '../../functions/vipDB.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuVIP(ctx) {
  const { reply, sender, pushName, client, jid, msg } = ctx;
  const cmdVips = getVIPCommands();

  const ehVIP = isVIP(sender);
  const ehDono = isOwner(sender);

  if (!ehVIP && !ehDono) {
    return reply(
      `⛔ *ACESSO NEGADO*\n\n` +
      `Você não é um usuário VIP.\n` +
      `Para desbloquear comandos exclusivos, adquira o VIP com o dono do bot.`
    );
  }

  let menuText = `╭━〔💎 𝐌𝐄𝐍𝐔 𝐕𝐈𝐏 💎〕━╮\n` +
    `│\n` +
    `│  👤 Olá, ${pushName}!\n` +
    `│  💎 Status: Ativado ✅\n`;

  if (ehVIP) {
    const exp = new Date(getVipExpiracao(sender)).toLocaleDateString('pt-BR');
    menuText += `│  📅 Expira em: ${exp}\n`;
  } else {
    menuText += `│  👑 Você é o Dono\n`;
  }

  menuText += `│\n` +
    `│  𖹭 ⚡ 𝗙𝗘𝗥𝗥𝗔𝗠𝗘𝗡𝗧𝗔𝗦 𝗩𝗜𝗣  𖹭\n` +
    `│  ╰┈➤ 📊 ${PREFIX}vipinfo\n` +
    `│  ╰┈➤ 🔐 ${PREFIX}vipsenha <tam>\n` +
    `│  ╰┈➤ 📱 ${PREFIX}vipqr <texto>\n` +
    `│  ╰┈➤ 🔒 ${PREFIX}vipcifrar <texto>\n` +
    `│  ╰┈➤ 🔓 ${PREFIX}vipdecifrar <codigo>\n` +
    `│  ╰┈➤ 😃 ${PREFIX}vipemoji <emoji>\n` +
    `│\n`;

  if (cmdVips.length > 0) {
    menuText += `│  𖹭 🎁 𝗖𝗢𝗠𝗔𝗡𝗗𝗢𝗦 𝗘𝗫𝗧𝗥𝗔𝗦  𖹭\n`;
    for (const cmd of cmdVips) {
      menuText += `│  ╰┈➤ 💎 ${PREFIX}${cmd}\n`;
    }
    menuText += `│\n`;
  }

  menuText += `╰━━━━━━━〔 💎 Área Premium 💎 〕━━━━━━━╯`;

  const botoes = gerarBotoesAleatorios('menuvip');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('vip');
    if (foto) return reply(menuText, { image: foto });
    return reply(menuText);
  }
}

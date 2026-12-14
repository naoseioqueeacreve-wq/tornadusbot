import { PREFIX, OWNER_NICK } from '../../config.js';
import { isOwner } from '../../functions/permissions.js';
import { isVIP } from '../../functions/vipDB.js';
import { enviarBotoes, botaoLista, botaoResposta } from '../../functions/botoes.js';
import { getFotoMenu } from './utils.js';

export async function executeMenu(ctx) {
  const { reply, sender, pushName, client, jid, msg } = ctx;
  const hora = new Date().toLocaleTimeString('pt-BR');
  const numero = sender.split('@')[0].split(':')[0];
  const ehDono = isOwner(sender);

  let menuText =
    `╭━〔 ⚡ 𝐏𝐈𝐊𝐀𝐂𝐇𝐔 𝐁𝐎𝐓  〕━╮\n` +
    `│\n` +
    `│  ⚡ Olá, @${numero}!\n` +
    `│\n` +
    `│  *Eu sou o Pikachu Bot, seu assistente*\n` +
    `│  *virtual completo para WhatsApp!*\n` +
    `│\n` +
    `│  ⚡ 𝗦𝗨𝗔𝗦 𝗜𝗡𝗙𝗢𝗥𝗠𝗔𝗖̧𝗢̃𝗘𝗦:\n` +
    `│  📱 *Número*: ${numero}\n` +
    `│  👑 *Dono*: ${OWNER_NICK}\n` +
    `│  👤 *Usuário*: ${pushName}\n` +
    `│  💎 *VIP*: ${isVIP(sender) ? 'Sim ✅' : 'Não ❌'}\n` +
    `│  💎 *Premium*: ${ehDono ? 'Sim ✅' : 'Não ❌'}\n` +
    `│  ⏰ *Hora*: ${hora}\n` +
    `│\n` +
    `╰━〔 👑 Dᴏɴᴏ: ${OWNER_NICK} ⚡ 〕━╯\n` +
    `\n` +
    `╭━〔 📂 𝗠𝗘𝗡𝗨𝗦 📂 〕━╮\n` +
    `│  🛡️ ${PREFIX}menuadmin\n` +
    `│  🎮 ${PREFIX}menugame\n` +
    `│  🗡️ ${PREFIX}menurg\n` +
    `│  🏙️ ${PREFIX}menucidade\n` +
    `│  ⚡ ${PREFIX}menupokemon\n` +
    `│  📥 ${PREFIX}menubaixar\n` +
    `│  👥 ${PREFIX}menumembros\n` +
    `│  🕊️ ${PREFIX}menureligioso\n` +
    `│  💎 ${PREFIX}menuvip\n` +
    `│  👑 ${PREFIX}menudono\n` +
    `╰━〔 ⚡*feito por jao™*〕━╯\n\n` +
    `👇 *Toque no botão abaixo para acessar os menus!*`;

  const secoes = [
    {
      titulo: "🛡️ 𝙰𝙳𝙼𝙸𝙽𝙸𝚂𝚃𝚁𝙰𝙲̧𝙰̃𝙾 ↴",
      linhas: [
        { titulo: "👑 MENU DONO", descricao: "Comandos exclusivos do dono.", tag: "Dono", id: `${PREFIX}menudono` },
        { titulo: "🛡️ MENU ADMIN", descricao: "Ferramentas de moderação.", tag: "Admin", id: `${PREFIX}menuadmin` }
      ]
    },
    {
      titulo: "🎮 𝙹𝙾𝙶𝙾𝚂 𝙴 𝚁𝙿𝙶 ↴",
      linhas: [
        { titulo: "🎮 MENU GAME", descricao: "Jogos e brincadeiras.", tag: "Games", id: `${PREFIX}menugame` },
        { titulo: "🗡️ MENU RPG", descricao: "Sistema de economia.", tag: "RPG", id: `${PREFIX}menurg` },
        { titulo: "🏙️ MENU CIDADE", descricao: "Gerencie sua cidade.", tag: "Cidade", id: `${PREFIX}menucidade` },
        { titulo: "⚡ MENU POKÉMON", descricao: "Capture, batalhe e treine.", tag: "Pokémon", id: `${PREFIX}menupokemon` }
      ]
    },
    {
      titulo: "📂 𝙾𝚄𝚃𝚁𝙾𝚂 𝙼𝙴𝙽𝚄𝚂 ↴",
      linhas: [
        { titulo: "📥 MENU DOWNLOADS", descricao: "Downloads de mídias.", tag: "Downloads", id: `${PREFIX}menubaixar` },
        { titulo: "👥 MENU MEMBROS", descricao: "Utilidades para membros.", tag: "Membros", id: `${PREFIX}menumembros` },
        { titulo: "🕊️ MENU RELIGIOSO", descricao: "Conteúdo religioso.", tag: "Fé", id: `${PREFIX}menureligioso` },
        { titulo: "💎 MENU VIP", descricao: "Área exclusiva VIP.", tag: "VIP", id: `${PREFIX}menuvip` }
      ]
    }
  ];

  const botoes = [
    botaoLista('『 𝑨𝑩𝑹𝑰𝑹 𝑴𝑬𝑵𝑼𝑺 』', secoes),
    botaoResposta('⚡ MEU DONO', `${PREFIX}ping`)
  ];

  try {
    await enviarBotoes(client, jid, {
      titulo: '⚡ Pikachu Bot 🍃',
      corpo: menuText,
      rodape: '© Pikachu Bot',
      mencoes: [sender],
      botoes: botoes
    }, msg);
  } catch (e) {
    const foto = getFotoMenu('menu');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

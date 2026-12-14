import { PREFIX } from '../../config.js';
import { enviarBotoes, botaoResposta } from '../../functions/botoes.js';
import { getFotoMenu, filtrarMenuVIP, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuRPG(ctx) {
  const { reply, client, jid, msg, sender } = ctx;

  let menuText = `╭━━━〔 🗡️ 𝗠𝗘𝗡𝗨 𝗥𝗣𝗚 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 🎓 𝗡𝗜́𝗩𝗘𝗟 𖹭\n` +
    `│  ╰┈➤ 📊 ${PREFIX}meunivel\n` +
    `│\n` +
    `│  𖹭 💰 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔 𖹭\n` +
    `│  ╰┈➤ 👤 ${PREFIX}perfilrpg\n` +
    `│  ╰┈➤ 🏦 ${PREFIX}banco\n` +
    `│  ╰┈➤ 💸 ${PREFIX}pix @user\n` +
    `│\n` +
    `│  𖹭 🎲 𝗚𝗔𝗡𝗛𝗔𝗥 𝗗𝗜𝗡𝗛𝗘𝗜𝗥𝗢 𖹭\n` +
    `│  ╰┈➤ 💼 ${PREFIX}trabalhar\n` +
    `│  ╰┈➤ 📋 ${PREFIX}empregos\n` +
    `│  ╰┈➤ 🎰 ${PREFIX}apostar\n` +
    `│  ╰┈➤ 📈 ${PREFIX}investir\n` +
    `│  ╰┈➤ 🥷 ${PREFIX}roubar @user\n` +
    `│\n` +
    `│  𖹭 🎰 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔 𝗔𝗩𝗔𝗡𝗖̧𝗔𝗗𝗔 𖹭\n` +
    `│  ╰┈➤ 🎟️ ${PREFIX}raspadinha <v>\n` +
    `│  ╰┈➤ 🎰 ${PREFIX}cassino <v>\n` +
    `│  ╰┈➤ ⚔️ ${PREFIX}duelo @user <v>\n` +
    `│  ╰┈➤ 🎁 ${PREFIX}presentear @user <v>\n` +
    `│  ╰┈➤ 🏆 ${PREFIX}top\n` +
    `│  ╰┈➤ 🏦 ${PREFIX}topbanco\n` +
    `│\n` +
    `│  𖹭 💊 𝗣𝗢𝗖̧𝗢̃𝗘𝗦 𖹭\n` +
    `│  ╰┈➤ 💊 ${PREFIX}lojapocoes\n` +
    `│  ╰┈➤ 🛒 ${PREFIX}comprarpocao\n` +
    `│  ╰┈➤ ✨ ${PREFIX}meusbuffs\n` +
    `│\n` +
    `│  𖹭 🏦 𝗘𝗠𝗣𝗥𝗘́𝗦𝗧𝗜𝗠𝗢 𖹭\n` +
    `│  ╰┈➤ 💰 ${PREFIX}emprestimo\n` +
    `│  ╰┈➤ ✅ ${PREFIX}pagaremprestimo\n` +
    `│\n` +
    `│  𖹭 🏠 𝗖𝗔𝗦𝗔𝗦 𖹭\n` +
    `│  ╰┈➤ 🏠 ${PREFIX}casas\n` +
    `│  ╰┈➤ 🛒 ${PREFIX}comprarcasa\n` +
    `│\n` +
    `│  𖹭 🐾 𝗣𝗘𝗧𝗦 𖹭\n` +
    `│  ╰┈➤ 🐾 ${PREFIX}adotar\n` +
    `│  ╰┈➤ 📋 ${PREFIX}pets\n` +
    `│  ╰┈➤ 🔄 ${PREFIX}trocarpet\n` +
    `│  ╰┈➤ ⚔️ ${PREFIX}batalhapet\n` +
    `│\n` +
    `│  𖹭 🌾 𝗙𝗔𝗭𝗘𝗡𝗗𝗔 𖹭\n` +
    `│  ╰┈➤ 🌾 ${PREFIX}fazendas\n` +
    `│  ╰┈➤ 🛒 ${PREFIX}comprarfazenda\n` +
    `│  ╰┈➤ 🏡 ${PREFIX}minhafazenda\n` +
    `│  ╰┈➤ 🐄 ${PREFIX}lojaanimais\n` +
    `│  ╰┈➤ 🐾 ${PREFIX}compraranimal\n` +
    `│  ╰┈➤ 🔧 ${PREFIX}melhorias\n` +
    `│  ╰┈➤ ⬆️ ${PREFIX}comprarmelhoria\n` +
    `│  ╰┈➤ 💰 ${PREFIX}coletar\n` +
    `│\n` +
    `│  𖹭 🏙️ 𝗖𝗜𝗗𝗔𝗗𝗘 𖹭\n` +
    `│  ╰┈➤ 🏙️ ${PREFIX}menucidade\n` +
    `│\n` +
    `│  𖹭 🎣 𝗣𝗘𝗦𝗖𝗔 𖹭\n` +
    `│  ╰┈➤ 🎣 ${PREFIX}pescar\n` +
    `│  ╰┈➤ 🐠 ${PREFIX}aquario\n` +
    `│  ╰┈➤ 💰 ${PREFIX}venderpeixes\n` +
    `│  ╰┈➤ 🪱 ${PREFIX}comprariscas\n` +
    `│\n` +
    `│  𖹭 🏰 𝗖𝗟𝗔̃𝗘𝗦 𖹭\n` +
    `│  ╰┈➤ 🏰 ${PREFIX}criarcla\n` +
    `│  ╰┈➤ ➕ ${PREFIX}entrarcla\n` +
    `│  ╰┈➤ ➖ ${PREFIX}saircla\n` +
    `│  ╰┈➤ 📋 ${PREFIX}meucla\n` +
    `│  ╰┈➤ 🏆 ${PREFIX}rankingclas\n` +
    `│\n` +
    `│  𖹭 💍 𝗖𝗔𝗦𝗔𝗠𝗘𝗡𝗧𝗢 𖹭\n` +
    `│  ╰┈➤ 💍 ${PREFIX}casar @user\n` +
    `│  ╰┈➤ 💔 ${PREFIX}divorciar\n` +
    `│  ╰┈➤ 📋 ${PREFIX}meucasamento\n` +
    `│\n` +
    `│  𖹭 🎁 𝗕𝗢̂𝗡𝗨𝗦 𖹭\n` +
    `│  ╰┈➤ 🎁 125 coins/dia\n` +
    `│\n` +
    `╰━━━〔 🗡️ Aventura RPG 〕━━━╯`;

  menuText = filtrarMenuVIP(menuText);

  const botoes = [
    botaoResposta('🏙️ MENU CIDADE', `${PREFIX}menucidade`),
    ...gerarBotoesAleatorios('menurg')
  ];

  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', mencoes: [sender], botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('rpg');
    if (foto) return reply(menuText, { image: foto });
    return reply(menuText);
  }
      }

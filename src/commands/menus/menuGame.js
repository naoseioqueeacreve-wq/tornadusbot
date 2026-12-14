import { PREFIX } from '../../config.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, filtrarMenuVIP, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuGame(ctx) {
  const { reply, sender, client, jid, msg } = ctx;

  let menuText = `╭━━━〔 🎮 𝗠𝗘𝗡𝗨 𝗚𝗔𝗠𝗘 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 🕹️ 𝗝𝗢𝗚𝗢𝗦 𝗥𝗔́𝗣𝗜𝗗𝗢𝗦 𖹭\n` +
    `│  ╰┈➤ ✊ ${PREFIX}ppt\n` +
    `│  ╰┈➤ 🤔 ${PREFIX}adivinha\n` +
    `│  ╰┈➤ 🎲 ${PREFIX}chutar\n` +
    `│  ╰┈➤ 🎰 ${PREFIX}roleta-russa\n` +
    `│  ╰┈➤ 🃏 ${PREFIX}21 (Blackjack)\n` +
    `│\n` +
    `│  𖹭 🧠 𝗝𝗢𝗚𝗢𝗦 𝗗𝗘 𝗥𝗔𝗖𝗜𝗢𝗖𝗜́𝗡𝗜𝗢 𖹭\n` +
    `│  ╰┈➤ 📝 ${PREFIX}forca\n` +
    `│  ╰┈➤ 🔠 ${PREFIX}anagrama\n` +
    `│  ╰┈➤ 📖 ${PREFIX}palavra\n` +
    `│  ╰┈➤ 🧠 ${PREFIX}matematica\n` +
    `│  ╰┈➤ 🚩 ${PREFIX}bandeira\n` +
    `│  ╰┈➤ 🧩 ${PREFIX}memoria\n` +
    `│  ╰┈➤ 🔤 ${PREFIX}stop\n` +
    `│\n` +
    `│  𖹭 🎲 𝗝𝗢𝗚𝗢𝗦 𝗗𝗘 𝗚𝗥𝗨𝗣𝗢 𖹭\n` +
    `│  ╰┈➤ ⭕ ${PREFIX}velha @user\n` +
    `│  ╰┈➤ 🧩 ${PREFIX}quebracabeca\n` +
    `│  ╰┈➤ 😈 ${PREFIX}vdd\n` +
    `│  ╰┈➤ 🍻 ${PREFIX}eununca\n` +
    `│  ╰┈➤ 🦁 ${PREFIX}quizanimal\n` +
    `│  ╰┈➤ 🤗 ${PREFIX}abracar @user\n` +
    `│  ╰┈➤ 💋 ${PREFIX}beijar @user\n` +
    `│  ╰┈➤ 🥰 ${PREFIX}elogiar @user\n` +
    `│\n` +
    `│  𖹭 📊 𝗠𝗘𝗗𝗜𝗗𝗢𝗥𝗘𝗦 𖹭\n` +
    `│  ╰┈➤ ✨ ${PREFIX}bonito\n` +
    `│  ╰┈➤ 🧠 ${PREFIX}qi\n` +
    `│  ╰┈➤ 🍀 ${PREFIX}azar\n` +
    `│  ╰┈➤ 🗣️ ${PREFIX}carisma\n` +
    `│  ╰┈➤ 🤢 ${PREFIX}fedorento\n` +
    `│  ╰┈➤ 🏳️‍🌈 ${PREFIX}gay\n` +
    `│  ╰┈➤ 🐂 ${PREFIX}corno\n` +
    `│  ╰┈➤ 💋 ${PREFIX}beijo\n` +
    `│  ╰┈➤ 🚢 ${PREFIX}ship @user\n` +
    `│  ╰┈➤ ❓ ${PREFIX}quem\n` +
    `│\n` +
    `│  𖹭 👻 𝗙𝗡𝗔𝗙 𖹭\n` +
    `│  ╰┈➤ 🐻 ${PREFIX}modofnaf\n` +
    `│\n` +
    `│  𖹭 🎁 𝗕𝗢̂𝗡𝗨𝗦 𖹭\n` +
    `│  ╰┈➤ 🎁 ${PREFIX}daily\n` +
    `│\n` +
    `╰━━━〔 🎮 Diversão Garantida 〕━━━╯`;

  menuText = filtrarMenuVIP(menuText);

  const botoes = gerarBotoesAleatorios('menugame');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', mencoes: [sender], botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('game');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

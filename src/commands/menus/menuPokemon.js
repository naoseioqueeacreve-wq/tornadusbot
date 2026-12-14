import { PREFIX } from '../../config.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, filtrarMenuVIP, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuPokemon(ctx) {
  const { reply, sender, client, jid, msg } = ctx;

  let menuText = `╭━━━〔 ⚡ 𝗠𝗘𝗡𝗨 𝗣𝗢𝗞𝗘𝗠𝗢𝗡 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 🎒 𝗦𝗨𝗔 𝗖𝗢𝗟𝗘𝗖̧𝗔̃𝗢 𖹭\n` +
    `│  ╰┈➤ 🎮 ${PREFIX}pokemon\n` +
    `│  ╰┈➤ 🐾 ${PREFIX}meuspokemons\n` +
    `│  ╰┈➤ 🔄 ${PREFIX}trocar <nº>\n` +
    `│  ╰┈➤ 🍖 ${PREFIX}alimentar <item>\n` +
    `│\n` +
    `│  𖹭 ⚔️ 𝗕𝗔𝗧𝗔𝗟𝗛𝗔𝗦 𖹭\n` +
    `│  ╰┈➤ 🆚 ${PREFIX}batalhapokemon @user\n` +
    `│  ╰┈➤ 💥 ${PREFIX}ataque1 / ataque2 / ataque3\n` +
    `│\n` +
    `│  𖹭 🔥 𝗥𝗔𝗜𝗗𝗦 𖹭\n` +
    `│  ╰┈➤ 📖 ${PREFIX}raid ajuda\n` +
    `│  ╰┈➤ ⚔️ ${PREFIX}raid entrar [n1 n2]\n` +
    `│  ╰┈➤ 🚪 ${PREFIX}raid sair\n` +
    `│  ╰┈➤ 🎯 ${PREFIX}raid capturar\n` +
    `│  ╰┈➤ 🎫 ${PREFIX}passe\n` +
    `│  ╰┈➤ 🛒 ${PREFIX}comprarpasse [qtd]\n` +
    `│\n` +
    `│  𖹭 🛒 𝗟𝗢𝗝𝗔𝗦 𖹭\n` +
    `│  ╰┈➤ 🏪 ${PREFIX}lojapokemon\n` +
    `│  ╰┈➤ 🔴 ${PREFIX}lojapokebola\n` +
    `│  ╰┈➤ 💰 ${PREFIX}comprar <item>\n` +
    `│\n` +
    `│  𖹭 🕸️ 𝗖𝗔𝗣𝗧𝗨𝗥𝗔 𖹭\n` +
    `│  ╰┈➤ 🔍 ${PREFIX}capturar <nome>\n` +
    `│\n` +
    `│  𖹭 👑 𝗔𝗗𝗠 / 𝗗𝗢𝗡𝗢 𖹭\n` +
    `│  ╰┈➤ ✅ ${PREFIX}ativarspawn\n` +
    `│  ╰┈➤ 🛑 ${PREFIX}desativarspawn\n` +
    `│  ╰┈➤ 🚀 ${PREFIX}spawn\n` +
    `│  ╰┈➤ 🔥 ${PREFIX}ativarraid\n` +
    `│  ╰┈➤ 🔕 ${PREFIX}desativarraid\n` +
    `│  ╰┈➤ ⚡ ${PREFIX}forcarraid [1-5]\n` +
    `│\n` +
    `╰━━━〔 ⚡ Mundo Pokémon 🔴 〕━━━╯`;

  menuText = filtrarMenuVIP(menuText);

  const botoes = gerarBotoesAleatorios('menupokemon');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', mencoes: [sender], botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('menupokemon');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

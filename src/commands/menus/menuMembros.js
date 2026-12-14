import { PREFIX } from '../../config.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, filtrarMenuVIP, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuMembros(ctx) {
  const { reply, client, jid, msg } = ctx;

  let menuText = `╭━━━〔 👥 𝗠𝗘𝗡𝗨 𝗠𝗘𝗠𝗕𝗥𝗢𝗦 〕━━━╮\n` +
    `│\n` +
    `│  𖹭 ⚙️ 𝗕𝗔𝗦𝗜𝗖𝗢𝗦  𖹭\n` +
    `│  ╰┈➤ 👤 ${PREFIX}perfil\n` +
    `│  ╰┈➤ 📊 ${PREFIX}meunivel\n` +
    `│  ╰┈➤ 🏅 ${PREFIX}meulevel\n` +
    `│  ╰┈➤ 🆔 ${PREFIX}id\n` +
    `│  ╰┈➤ 📊 ${PREFIX}info\n` +
    `│  ╰┈➤ ⏰ ${PREFIX}uptime\n` +
    `│\n` +
    `│  𖹭 😴 𝗔𝗙𝗞  𖹭\n` +
    `│  ╰┈➤ 📴 ${PREFIX}afk <motivo>\n` +
    `│  ╰┈➤ 📋 ${PREFIX}afklista\n` +
    `│  ╰┈➤ _(saia do AFK enviando msg)_\n` +
    `│\n` +
    `│  𖹭 🎨 𝗙𝗜𝗚𝗨𝗥𝗜𝗡𝗛𝗔𝗦  𖹭\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}s\n` +
    `│  ╰┈➤ 🏞️ ${PREFIX}toimage\n` +
    `│  ╰┈➤ 🎞️ ${PREFIX}togif\n` +
    `│  ╰┈➤ 🏷️ ${PREFIX}take <nome>\n` +
    `│  ╰┈➤ 🎨 ${PREFIX}brat <texto>\n` +
    `│  ╰┈➤ 💚 ${PREFIX}bratverde <texto>\n` +
    `│  ╰┈➤ 🎬 ${PREFIX}bratvideo <texto>\n` +
    `│\n` +
    `│  𖹭 🔍 𝗣𝗘𝗦𝗤𝗨𝗜𝗦𝗔𝗦  𖹭\n` +
    `│  ╰┈➤ 📌 ${PREFIX}pinterest <busca>\n` +
    `│  ╰┈➤ 🔍 ${PREFIX}ytsearch <busca>\n` +
    `│\n` +
    `│  𖹭 🛠️ 𝗨𝗧𝗜𝗟𝗜𝗗𝗔𝗗𝗘𝗦 𖹭\n` +
    `│  ╰┈➤ 🎵 ${PREFIX}letra <música>\n` +
    `│  ╰┈➤ 📱 ${PREFIX}playstore <app>\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}metadinha\n` +
    `│\n` +
    `│  𖹭 📅 𝗗𝗔𝗧𝗔 𝗘 𝗛𝗢𝗥𝗔  𖹭\n` +
    `│  ╰┈➤ 📅 ${PREFIX}data\n` +
    `│  ╰┈➤ ⏰ ${PREFIX}hora\n` +
    `│  ╰┈➤ 🎂 ${PREFIX}idade <dd/mm/aaaa>\n` +
    `│\n` +
    `│  𖹭 🧮 𝗖𝗔𝗟𝗖𝗨𝗟𝗔𝗗𝗢𝗥𝗔𝗦  𖹭\n` +
    `│  ╰┈➤ 🧮 ${PREFIX}calc <expr>\n` +
    `│  ╰┈➤ 🏋️ ${PREFIX}imc <peso> <altura>\n` +
    `│  ╰┈➤ 📊 ${PREFIX}porcentagem <v> <%>\n` +
    `│  ╰┈➤ 📐 ${PREFIX}regra3 <a> <b> <c>\n` +
    `│  ╰┈➤ 💰 ${PREFIX}juros <c> <%> <t>\n` +
    `│\n` +
    `│  𖹭 🔐 𝗚𝗘𝗥𝗔𝗗𝗢𝗥𝗘𝗦  𖹭\n` +
    `│  ╰┈➤ 🔐 ${PREFIX}senha <tam>\n` +
    `│  ╰┈➤ 🎲 ${PREFIX}sortear <min> <max>\n` +
    `│  ╰┈➤ 🎯 ${PREFIX}escolher <op1, op2...>\n` +
    `│\n` +
    `│  𖹭 📝 𝗧𝗘𝗫𝗧𝗢  𖹭\n` +
    `│  ╰┈➤ 📝 ${PREFIX}contar <texto>\n` +
    `│  ╰┈➤ 🔃 ${PREFIX}inverter <texto>\n` +
    `│  ╰┈➤ 🔠 ${PREFIX}maiusculo <texto>\n` +
    `│  ╰┈➤ 🔡 ${PREFIX}minusculo <texto>\n` +
    `│  ╰┈➤ 📡 ${PREFIX}morse <texto>\n` +
    `│  ╰┈➤ 💻 ${PREFIX}binario <texto>\n` +
    `│  ╰┈➤ 🔐 ${PREFIX}base64 <txt>\n` +
    `│\n` +
    `│  𖹭 ✅ 𝗩𝗔𝗟𝗜𝗗𝗔𝗖̧𝗢̃𝗘𝗦  𖹭\n` +
    `│  ╰┈➤ ✅ ${PREFIX}validarcpf <cpf>\n` +
    `│\n` +
    `│  𖹭 🌤️ 𝗢𝗨𝗧𝗥𝗢𝗦  𖹭\n` +
    `│  ╰┈➤ 🌤️ ${PREFIX}clima <cidade>\n` +
    `│  ╰┈➤ 🔤 ${PREFIX}sigla <sigla>\n` +
    `│  ╰┈➤ 🎲 ${PREFIX}quem <pergunta>\n` +
    `│\n` +
    `╰━━━〔 👥 Área dos Membros 〕━━━╯`;

  menuText = filtrarMenuVIP(menuText);

  const botoes = gerarBotoesAleatorios('menumembros');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('menumembros');
    if (foto) return reply(menuText, { image: foto });
    return reply(menuText);
  }
      }

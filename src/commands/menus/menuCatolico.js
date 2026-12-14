import { PREFIX } from '../../config.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuCatolico(ctx) {
  const { reply, sender, pushName, client, jid, msg } = ctx;

  const menuText = `✝️ ━━━━━━━━ MENU CATÓLICO ━━━━━━━━ ✝️\n` +
    `\n` +
    `┌─── • 📿 FÉ CATÓLICA • ───┐\n` +
    `│\n` +
    `│  🙏 A paz de Cristo, ${pushName}!\n` +
    `│\n` +
    `│  Bem-vindo(a) ao espaço dedicado\n` +
    `│  à doutrina e tradição católica.\n` +
    `│  Aqui você encontra orações, santos\n` +
    `│  e ensinamentos da Igreja.\n` +
    `│\n` +
    `└──────────────────────┘\n` +
    `\n` +
    `✨ Orações Rápidas:\n` +
    `> *Pai Nosso:* "Pai nosso que estais nos céus,\n` +
    `> santificado seja o vosso nome..."\n` +
    `>\n` +
    `> *Ave Maria:* "Ave Maria, cheia de graça,\n` +
    `> o Senhor é convosco..."\n` +
    `\n` +
    `┌─ ⚙️ COMANDOS ─┐\n` +
    `│  ⛪ ${PREFIX}papa <nome>\n` +
    `│  📜 ${PREFIX}papa (ver lista)\n` +
    `│  🏛️ ${PREFIX}santuario <nome>\n` +
    `│  👤 ${PREFIX}bispo <nome>\n` +
    `│  🙏 ${PREFIX}padre <nome>\n` +
    `│  📅 ${PREFIX}santododia\n` +
    `└──────────────┘\n` +
    `\n` +
    `📿 _"A fé é o firme fundamento das coisas\n` +
    `que se esperam."_ \n` +
    `   — Hebreus 11:1\n` +
    `\n` +
    `✝️ ━━━━━━━━━━━━━━━━━━━━━━━━━ ✝️`;

  const botoes = gerarBotoesAleatorios('menucatolico');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', mencoes: [sender], botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('catolico');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

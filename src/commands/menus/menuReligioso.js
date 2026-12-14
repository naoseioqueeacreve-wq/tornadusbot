import { PREFIX } from '../../config.js';
import { isOwner, isAdmin } from '../../functions/permissions.js';
import { isVIP } from '../../functions/vipDB.js';
import { getReligiao } from '../../functions/religiaoDB.js';
import { enviarBotoes } from '../../functions/botoes.js';
import { getFotoMenu, gerarBotoesAleatorios } from './utils.js';

export async function executeMenuReligioso(ctx) {
  const { reply, sender, pushName, isGroup, groupMetadata, client, jid, msg } = ctx;

  const numero = sender.split('@')[0].split(':')[0];
  const ehDono = isOwner(sender);
  const ehAdm = isGroup ? isAdmin(sender, groupMetadata) : false;
  const ehVip = isVIP(sender);
  const religiaoSalva = getReligiao(sender) || 'Não informada';

  const agora = new Date();
  const horaBrasilia = agora.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const dataBrasilia = agora.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

  const menuText = `⚡ ━━━━━━━━ PIKACHU EVANGELIZA ━━━━━━━━ ⚡\n` +
    `\n` +
    `┌─── • 🕊️ PAZ DO SENHOR • ───┐\n` +
    `│\n` +
    `│  🙏 Olá, ${pushName}!\n` +
    `│\n` +
    `│  👤 Nome » ${pushName}\n` +
    `│  📱 Número » ${numero}\n` +
    `│  📖 Religião » ${religiaoSalva}\n` +
    `│\n` +
    `│  ────────── ✦ ──────────\n` +
    `│\n` +
    `│  💎 VIP » ${ehVip ? 'Sim ✅' : 'Não ❌'}\n` +
    `│  🛡️ ADM » ${ehAdm ? 'Sim ✅' : 'Não ❌'}\n` +
    `│  👑 Dono » ${ehDono ? 'Sim ✅' : 'Não ❌'}\n` +
    `│\n` +
    `│  ⏰ Hora » ${horaBrasilia}\n` +
    `│  📅 Data » ${dataBrasilia}\n` +
    `│\n` +
    `└──────────────────────┘\n` +
    `\n` +
    `✨ O que temos aqui?\n` +
    `> Um espaço dedicado à palavra de\n` +
    `> Deus, reflexões e momentos de paz.\n` +
    `\n` +
    `┌─ 📂 MENUS RELIGIOSOS ─┐\n` +
    `│  ⛪ ${PREFIX}menucatolico\n` +
    `│  (Mais menus em breve...)\n` +
    `└──────────────┘\n` +
    `\n` +
    `┌─ ⚙️ SEUS COMANDOS ─┐\n` +
    `│  📝 ${PREFIX}religiao <sua fé>\n` +
    `│  👤 ${PREFIX}religiao (ver perfil)\n` +
    `└──────────────┘\n` +
    `\n` +
    `✝️ "O Senhor é o meu pastor, nada me faltará."\n` +
    `   — Salmos 23:1\n` +
    `\n` +
    `⚡ ━━━━━━━━━━━━━━━━━━━━━━━━━ ⚡`;

  const botoes = gerarBotoesAleatorios('menureligioso');
  try {
    await enviarBotoes(client, jid, { corpo: menuText, rodape: '© Pikachu Bot', mencoes: [sender], botoes }, msg);
  } catch (e) {
    const foto = getFotoMenu('religioso');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

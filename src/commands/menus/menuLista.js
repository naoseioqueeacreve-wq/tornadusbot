import { PREFIX } from '../../config.js';
import { enviarBotoes, botaoLista } from '../../functions/botoes.js';

export async function executeMenuLista(ctx) {
  const { client, msg, pushName, jid } = ctx;

  const texto = `⚡ *PIKACHU BOT* 🍃\n\n` +
    `👤 *USUARIO:* @${pushName}\n` +
    `🎒 *Escolha o menu desejado abaixo!* ↴`;

  const secoes = [
    {
      titulo: "⏤͟͟͞͞ 𝙿𝚁𝙸𝙽𝙲𝙸𝙿𝙰𝙻 ↴",
      linhas: [
        { titulo: "⚡ MENU PRINCIPAL 💖", descricao: "O menu inicial do bot.", tag: "Popular", id: `${PREFIX}menu` }
      ]
    }
  ];

  const botoes = [
    botaoLista('『 𝑽𝑬𝑹 𝑳𝑰𝑺𝑻𝑨 』', secoes)
  ];

  try {
    await enviarBotoes(client, jid, {
      corpo: texto,
      rodape: '© Pikachu Bot',
      mencoes: [msg.key.participant || msg.key.remoteJid],
      botoes: botoes
    }, msg);
  } catch (error) {
    console.error('[MENU LISTA] Erro:', error);
    return ctx.reply('❌ Seu WhatsApp não suporta listas. Use !menu.');
  }
}

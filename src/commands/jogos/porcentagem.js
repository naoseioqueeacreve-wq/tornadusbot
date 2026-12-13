import fs from 'node:fs';

const imagem = (nome) => new URL(`../../midia/porcentagem/${nome}.png`, import.meta.url);

// Cria um comando de porcentagem. Para fazer outro, é só chamar de novo.
function criarComando({ nome, titulo, frase, niveis }) {
  return async ({ client, msg, jid, sender }) => {
    // Alvo: quem foi marcado > quem foi respondido > quem digitou
    const info = msg.message?.extendedTextMessage?.contextInfo;
    const alvo = info?.mentionedJid?.[0] || info?.participant || sender;

    const pct = Math.floor(Math.random() * 101); // 0 a 100
    const cheios = Math.round(pct / 10);
    const barra = '█'.repeat(cheios) + '░'.repeat(10 - cheios);
    const comentario = niveis[pct < 35 ? 0 : pct < 70 ? 1 : 2];

    const texto = `${titulo}\n\n@${alvo.split('@')[0].split(':')[0]} ${frase} *${pct}%*\n${barra}\n\n${comentario}`;

    try {
      await client.sendMessage(jid, { image: fs.readFileSync(imagem(nome)), caption: texto, mentions: [alvo] }, { quoted: msg });
    } catch (e) {
      console.error(`[ERRO /${nome}]`, e.message);
      await client.sendMessage(jid, { text: texto, mentions: [alvo] }, { quoted: msg });
    }
  };
}

export const comandosPorcentagem = {
  sortudo: criarComando({
    nome: 'sortudo',
    titulo: '🍀 *MEDIDOR DE SORTE*',
    frase: 'está com a sorte em',
    niveis: ['💀 Nem abre caixa hoje.', '😐 Sorte na média, vai com calma.', '🤑 Hoje o drop lendário é seu!']
  }),
  viciado: criarComando({
    nome: 'viciado',
    titulo: '🎮 *MEDIDOR DE VÍCIO*',
    frase: 'está viciado em jogos em',
    niveis: ['🌳 Ainda lembra como é a luz do sol.', '🕹️ "Só mais uma partida"...', '🧟 Vai dormir, pelo amor!']
  }),
  noob: criarComando({
    nome: 'noob',
    titulo: '🐣 *MEDIDOR DE NOOB*',
    frase: 'é noob em',
    niveis: ['😎 Pro player detectado.', '🙂 Dá pro gasto.', '🤡 Atira na parede e ainda erra.']
  }),
  pro: criarComando({
    nome: 'pro',
    titulo: '🏆 *MEDIDOR DE PRO PLAYER*',
    frase: 'é pro player em',
    niveis: ['🥔 Joga numa batata.', '🎯 Já dá pra ranqueada.', '👑 Contrata esse monstro!']
  }),
  rico: criarComando({
    nome: 'rico',
    titulo: '💰 *MEDIDOR DE RICO*',
    frase: 'é rico em',
    niveis: ['🪙 Contando moedinha.', '💵 Já paga o passe de batalha.', '🛥️ Me faz um pix, patrão!']
  }),
  pobre: criarComando({
    nome: 'pobre',
    titulo: '🥲 *MEDIDOR DE POBRE*',
    frase: 'é pobre em',
    niveis: ['😎 Tá podendo, hein.', '🍜 No fim do mês é miojo.', '📉 Só joga o que é de graça.']
  }),
  gado: criarComando({
    nome: 'gado',
    titulo: '🐮 *MEDIDOR DE GADO*',
    frase: 'é gado em',
    niveis: ['🗿 Coração de gelo.', '👀 Responde rápido demais.', '🐂 Muuuuu! Gado premium.']
  })
};

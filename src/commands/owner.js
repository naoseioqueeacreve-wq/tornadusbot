import { OWNER_NUMBER, OWNER_NICK, MENU_FOTOS, PREFIX } from '../config.js';
import { isOwner } from '../functions/permissions.js';
import {
  getUsuario,
  salvarUsuario,
  lerDB,
  salvarDB
} from '../functions/rpg.js';
import { getNomePadraoGlobal, setNomePadraoGlobal } from '../functions/iaGrupoDB.js';
import fs from 'node:fs';
import path from 'node:path';
import { enviarBotoes, botaoResposta } from '../functions/botoes.js';

// =========================================
// ESTADO GLOBAL DO BOT
// =========================================
let botStatus = 'online';

export function isBotRestrito() {
  return botStatus === 'off';
}

// =========================================
// FUNÇÃO AUXILIAR
// =========================================
function getFotoMenu(nomeMenu) {
  const caminho = `./src/assets/menus/${nomeMenu}.jpg`;
  if (fs.existsSync(caminho)) return fs.readFileSync(caminho);
  return null;
}

// =========================================
// 🎲 FUNÇÃO PARA GERAR BOTÕES ALEATÓRIOS
// =========================================
function gerarBotoesAleatorios(menuAtual) {
  const menusDisponiveis = [
    { id: 'menu', text: '🏠 MENU PRINCIPAL' },
    { id: 'menurg', text: '🗡️ MENU RPG' },
    { id: 'menugame', text: '🎮 MENU GAME' },
    { id: 'menupokemon', text: '⚡ MENU POKÉMON' },
    { id: 'menubaixar', text: '📥 MENU DOWNLOADS' },
    { id: 'menumembros', text: '👥 MENU MEMBROS' },
    { id: 'menureligioso', text: '🕊️ MENU RELIGIOSO' },
    { id: 'menucatolico', text: '⛪ MENU CATÓLICO' },
    { id: 'menuvip', text: '💎 MENU VIP' }
  ];
  const menusFiltrados = menusDisponiveis.filter(m => m.id !== menuAtual);
  const sorteados = menusFiltrados.sort(() => 0.5 - Math.random()).slice(0, 2);
  return sorteados.map(m => botaoResposta(m.text, `${PREFIX}${m.id}`));
}

// =========================================
// MENU DO DONO
// =========================================
export async function executeMenuOwner(ctx) {
  const { reply, sender, client, jid, msg } = ctx;

  if (!isOwner(sender)) {
    return reply('❌ Você não tem permissão para acessar este menu.');
  }

  const statusAtual = botStatus === 'online' ? '🟢 ONLINE' : '🔒 RESTRITO';

  const menuText =
    `╭━━━〔 👑 𝗠𝗘𝗡𝗨 𝗗𝗢 𝗗𝗢𝗡𝗢 👑 〕━━━╮\n` +
    `│\n` +
    `│  👑 *Dono:* ${OWNER_NICK}\n` +
    `│  📊 *Status:* ${statusAtual}\n` +
    `│\n` +
    `│  𖹭 ⚙️ 𝗕𝗔́𝗦𝗜𝗖𝗢𝗦 𖹭\n` +
    `│  ╰┈➤ 💬 ${PREFIX}say <texto>\n` +
    `│  ╰┈➤ 🔄 ${PREFIX}reiniciar\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}fotomenu <menu>\n` +
    `│  ╰┈➤ 🏷️ ${PREFIX}nick-dono <nome>\n` +
    `│  ╰┈➤ 📝 ${PREFIX}setrecado\n` +
    `│  ╰┈➤ ➕ ${PREFIX}addcmd <nome> | <resp>\n` +
    `│  ╰┈➤ ➖ ${PREFIX}delcmd <nome>\n` +
    `│  ╰┈➤ 🤖 ${PREFIX}setnomeia <nome>\n` +
    `│\n` +
    `│  𖹭 👥 𝗖𝗢𝗡𝗧𝗥𝗢𝗟𝗘 𝗗𝗘 𝗚𝗥𝗨𝗣𝗢𝗦 𖹭\n` +
    `│  ╰┈➤ 🔗 ${PREFIX}entrar <link>\n` +
    `│  ╰┈➤ 🚪 ${PREFIX}sair\n` +
    `│  ╰┈➤ ☢️ ${PREFIX}nuke\n` +
    `│  ╰┈➤ 👑 ${PREFIX}seradm\n` +
    `│  ╰┈➤ 👤 ${PREFIX}sermembro\n` +
    `│\n` +
    `│  𖹭 🔒 𝗔𝗖𝗘𝗦𝗦𝗢 𖹭\n` +
    `│  ╰┈➤ 🔒 ${PREFIX}botoff\n` +
    `│  ╰┈➤ 🟢 ${PREFIX}boton\n` +
    `│  ╰┈➤ ⏰ ${PREFIX}horariooff <HH:MM> <HH:MM>\n` +
    `│  ╰┈➤ 👀 ${PREFIX}horariooff ver\n` +
    `│  ╰┈➤ ❌ ${PREFIX}horariooff cancelar\n` +
    `│\n` +
    `│  𖹭 💎 𝗦𝗜𝗦𝗧𝗘𝗠𝗔 𝗩𝗜𝗣 𖹭\n` +
    `│  ╰┈➤ ➕ ${PREFIX}addvip @user <dias>\n` +
    `│  ╰┈➤ ⚙️ ${PREFIX}addcmdvip <cmd>\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}rmcmdvip <cmd>\n` +
    `│\n` +
    `│  𖹭 📖 𝗔𝗨𝗧𝗢-𝗟𝗘𝗜𝗧𝗨𝗥𝗔 𖹭\n` +
    `│  ╰┈➤ ✅ ${PREFIX}auto-leitura on\n` +
    `│  ╰┈➤ 🛑 ${PREFIX}auto-leitura off\n` +
    `│  ╰┈➤ 👀 ${PREFIX}auto-leitura ver [n]\n` +
    `│  ╰┈➤ 📊 ${PREFIX}auto-leitura status\n` +
    `│  ╰┈➤ 🧹 ${PREFIX}auto-leitura limpar\n` +
    `│\n` +
    `│  𖹭 🛡️ 𝗔𝗡𝗧𝗜-𝗣𝗩 𖹭\n` +
    `│  ╰┈➤ ✅ ${PREFIX}antipv on\n` +
    `│  ╰┈➤ 🛑 ${PREFIX}antipv off\n` +
    `│\n` +
    `│  𖹭 🎨 𝗣𝗘𝗥𝗦𝗢𝗡𝗔𝗟𝗜𝗭𝗔𝗖̧𝗔̃𝗢 𖹭\n` +
    `│  ╰┈➤ 🖼️ ${PREFIX}fotomenu <menu>\n` +
    `│  ╰┈➤ 📸 ${PREFIX}definircmdfoto <cmd>\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}rmcmdfoto <cmd>\n` +
    `│\n` +
    `│  𖹭 📢 𝗖𝗔𝗡𝗔𝗟 𖹭\n` +
    `│  ╰┈➤ 📢 ${PREFIX}channel <link>\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}rmchannel\n` +
    `│\n` +
    `│  𖹭 🛡️ 𝗔𝗡𝗧𝗜-𝗙𝗟𝗢𝗢𝗗 𖹭\n` +
    `│  ╰┈➤ 🛡️ ${PREFIX}antiflood on/off\n` +
    `│  ╰┈➤ ⏱️ ${PREFIX}setdelay <segundos>\n` +
    `│  ╰┈➤ 📊 ${PREFIX}setlimite <nº>\n` +
    `│\n` +
    `│  𖹭 💰 𝗔𝗟𝗨𝗚𝗨𝗘𝗟 𖹭\n` +
    `│  ╰┈➤ 💰 ${PREFIX}aluguelglobal on/off\n` +
    `│  ╰┈➤ 📋 ${PREFIX}aluguel\n` +
    `│  ╰┈➤ ➕ ${PREFIX}rg_aluguel <num> <tempo>\n` +
    `│  ╰┈➤ 🔄 ${PREFIX}rn_aluguel <tempo>\n` +
    `│  ╰┈➤ ❌ ${PREFIX}rm_aluguel\n` +
    `│  ╰┈➤ 🧹 ${PREFIX}listar_alugueis\n` +
    `│  ╰┈➤ 🗑️ ${PREFIX}limpar_alugueis\n` +
    `│\n` +
    `│  𖹭 🎮 𝗣𝗢𝗞𝗘́𝗠𝗢𝗡 𖹭\n` +
    `│  ╰┈➤ ✅ ${PREFIX}ativarspawn\n` +
    `│  ╰┈➤ ❌ ${PREFIX}desativarspawn\n` +
    `│\n` +
    `│  𖹭 💸 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔 𖹭\n` +
    `│  ╰┈➤ ➕ ${PREFIX}addcoins @user <valor>\n` +
    `│  ╰┈➤ ➖ ${PREFIX}rmcoins @user <valor>\n` +
    `│\n` +
    `╰━━━〔 👑 Painel de Controle 👑 〕━━━╯`;

  const botoes = gerarBotoesAleatorios('menudono');

  try {
    await enviarBotoes(client, jid, {
      titulo: '👑 Menu do Dono',
      corpo: menuText,
      rodape: '© Pikachu Bot',
      mencoes: [sender],
      botoes: botoes
    }, msg);
  } catch (e) {
    console.error('[MENU DONO] Falha ao enviar com botões:', e.message);
    const foto = getFotoMenu('dono');
    if (foto) return reply(menuText, { image: foto, mentions: [sender] });
    return reply(menuText, { mentions: [sender] });
  }
}

// =========================================
// COMANDO: !say <texto>
// =========================================
export async function executeSay(ctx) {
  const { reply, sender, q } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');
  if (!q) return reply('❌ Use: !say seu texto aqui');
  return reply(q);
}

// =========================================
// COMANDO: !reiniciar
// =========================================
export async function executeReiniciar(ctx) {
  const { reply, sender } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');

  await reply('🔄 Reiniciando o sistema... Aguarde alguns segundos.');
  console.log('[DONO] Comando !reiniciar executado.');

  setTimeout(() => process.exit(0), 2000);
}

// =========================================
// COMANDO: !botoff
// =========================================
export async function executeBotOff(ctx) {
  const { reply, sender } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');
  if (botStatus === 'off') return reply('⚠️ O bot já está restrito.');

  botStatus = 'off';
  console.log('[DONO] Modo RESTRITO ativado.');
  return reply('🔒 *BOT RESTRITO ATIVADO*\n\nApenas o dono pode usar comandos.');
}

// =========================================
// COMANDO: !boton
// =========================================
export async function executeBotOn(ctx) {
  const { reply, sender } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');
  if (botStatus === 'online') return reply('⚠️ O bot já está liberado.');

  botStatus = 'online';
  console.log('[DONO] Bot LIBERADO.');
  return reply('🟢 *BOT LIBERADO*\n\nTodos podem usar comandos.');
}

// =========================================
// COMANDO: !nick-dono <nome>
// =========================================
export async function executeNickDono(ctx) {
  const { reply, sender, q } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');

  if (!q.trim()) {
    return reply(`🏷️ Use: !nick-dono <nome>\n\n📋 Regras:\n• Máximo 15 caracteres\n• Sem números`);
  }

  const nome = q.trim();

  if (nome.length > 15) return reply(`❌ Máximo 15 caracteres. Você digitou ${nome.length}.`);
  if (/\d/.test(nome)) return reply('❌ O nick não pode conter números.');
  if (nome.length < 2) return reply('❌ Pelo menos 2 caracteres.');

  await salvarConfig('OWNER_NICK', nome);
  const config = await import('../config.js');
  config.OWNER_NICK = nome;

  return reply(`✅ Nick do dono: *${nome}*`);
}

// =========================================
// COMANDO: !fotomenu <menu>
// =========================================
export async function executeFotoMenu(ctx) {
  const { reply, sender, q, msg, client } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');

  const quotedMsg = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const imageMsg = quotedMsg?.imageMessage || msg.message?.imageMessage;

  if (!imageMsg) {
    return reply(
      `🖼️ *COMO USAR:*\n\n` +
      `1. Envie uma foto\n` +
      `2. Marque a foto\n` +
      `3. Digite: !fotomenu <menu>\n\n` +
      `📋 *Menus:* menu, admin, game, dono, rpg, membros, baixar, vip, todos`
    );
  }

  const alvo = q.trim().toLowerCase();
  const menusValidos = ['menu', 'admin', 'game', 'dono', 'rpg', 'membros', 'baixar', 'vip', 'todos'];

  if (alvo && !menusValidos.includes(alvo)) {
    return reply(`❌ Menu inválido. Use: ${menusValidos.join(', ')}.`);
  }

  try {
    const { downloadContentFromMessage } = await import('@whiskeysockets/baileys');
    const stream = await downloadContentFromMessage(imageMsg, 'image');

    let buffer = Buffer.from([]);
    for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

    const fotosDir = './src/assets/menus';
    if (!fs.existsSync(fotosDir)) fs.mkdirSync(fotosDir, { recursive: true });

    const menusParaSalvar = (alvo === 'todos' || !alvo)
      ? ['menu', 'admin', 'game', 'dono', 'rpg', 'membros', 'baixar', 'vip']
      : [alvo];

    for (const menu of menusParaSalvar) {
      fs.writeFileSync(path.join(fotosDir, `${menu}.jpg`), buffer);
      console.log(`[FOTOMENU] Foto salva para: ${menu}`);
    }

    return reply(`✅ Foto definida para: *${menusParaSalvar.join(', ')}*`);

  } catch (error) {
    console.error('[FOTOMENU] Erro:', error.message);
    return reply('❌ Erro ao processar a imagem.');
  }
}

// =========================================
// HELPERS DE COINS (addcoins / rmcoins)
// =========================================
const soNumeros = (jid) => String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '');

// Aceita: 50000000 | 50.000.000 | 50,000,000 | 50k | 2m | 1.5m | 1b
function parseValor(texto) {
  let t = String(texto || '').toLowerCase().trim();
  if (!/^[\d.,]+[kmb]?$/.test(t)) return 0;

  const sufixo = /[kmb]$/.test(t) ? t.slice(-1) : '';
  const mult = { k: 1e3, m: 1e6, b: 1e9 }[sufixo] || 1;
  if (sufixo) t = t.slice(0, -1);

  const n = sufixo
    ? parseFloat(t.replace(',', '.'))      // 1.5m -> 1500000
    : parseInt(t.replace(/[.,]/g, ''), 10); // 50.000.000 -> 50000000

  const valor = Math.floor(n * mult);
  return Number.isFinite(valor) && valor > 0 ? valor : 0;
}

// Descobre quem vai receber/perder as coins
function resolverAlvoCoins(ctx) {
  const { sender, msg } = ctx;

  const contextInfo =
    msg.message?.extendedTextMessage?.contextInfo ||
    msg.message?.imageMessage?.contextInfo ||
    msg.message?.videoMessage?.contextInfo;

  const mentions = contextInfo?.mentionedJid || [];
  const replied = contextInfo?.participant;

  // Todas as formas (LID e número) que identificam VOCÊ (dono)
  const meusNumeros = new Set(
    [
      sender,
      msg.key?.participant,
      msg.key?.participantAlt,
      msg.key?.remoteJidAlt,
      ...[].concat(OWNER_NUMBER || [])
    ]
      .map(soNumeros)
      .filter(Boolean)
  );

  const ehEuMesmo = (jid) => meusNumeros.has(soNumeros(jid));

  let alvo = sender; // padrão: o próprio dono

  if (mentions.length > 0) {
    alvo = ehEuMesmo(mentions[0]) ? sender : mentions[0];
  } else if (replied) {
    alvo = ehEuMesmo(replied) ? sender : replied;
  }

  console.log(`[COINS] sender=${sender} | replied=${replied || '-'} | mention=${mentions[0] || '-'} | alvo=${alvo}`);
  return alvo;
}

async function alterarCoins(ctx, modo) {
  const { reply, sender, q } = ctx;

  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar este comando.');

  const cmd = modo === 'add' ? 'addcoins' : 'rmcoins';
  const partes = (q || '').trim().split(/\s+/).filter(Boolean);

  // pega o primeiro argumento que não seja @menção e seja um número válido
  const valor = partes
    .filter(p => !p.startsWith('@'))
    .map(parseValor)
    .find(v => v > 0);

  if (!valor) {
    return reply(
      `❌ Valor inválido.\n\n` +
      `Use:\n` +
      `• ${PREFIX}${cmd} <valor> (para você)\n` +
      `• ${PREFIX}${cmd} @user <valor>\n` +
      `• Responda a mensagem de alguém com ${PREFIX}${cmd} <valor>\n\n` +
      `Exemplos de valor: 50000, 50.000, 50k, 2m`
    );
  }

  const alvo = resolverAlvoCoins(ctx);
  const numAlvo = soNumeros(alvo);

  const userAlvo = await getUsuario(alvo);
  userAlvo.coins = Number(userAlvo.coins) || 0;

  let alterado;
  if (modo === 'add') {
    alterado = valor;
    userAlvo.coins += valor;
  } else {
    alterado = Math.min(valor, userAlvo.coins);
    userAlvo.coins -= alterado;
  }

  await salvarUsuario(alvo, userAlvo);

  console.log(`[DONO] ${modo === 'add' ? 'Adicionado' : 'Removido'} ${alterado} coins | alvo ${alvo}`);

  const titulo = modo === 'add' ? '✅ *COINS ADICIONADAS*' : '✅ *COINS REMOVIDAS*';
  const linha = modo === 'add'
    ? `💰 Adicionado: *+${alterado.toLocaleString('pt-BR')}*`
    : `💸 Removido: *-${alterado.toLocaleString('pt-BR')}*`;

  return reply(
    `${titulo}\n\n` +
    `👤 Usuário: @${numAlvo}\n` +
    `${linha}\n` +
    `💼 Novo saldo: ${userAlvo.coins.toLocaleString('pt-BR')}`,
    { mentions: [alvo] }
  );
}

// =========================================
// COMANDO: !addcoins
// =========================================
export async function executeAddCoins(ctx) {
  return alterarCoins(ctx, 'add');
}

// =========================================
// COMANDO: !rmcoins
// =========================================
export async function executeRmCoins(ctx) {
  return alterarCoins(ctx, 'rm');
}

// =========================================
// COMANDO: !setrecado
// =========================================
export async function executeSetRecado(ctx) {
  const { client, sender, reply } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono pode usar.');

  const texto = "🤖 Freddy Bot | Contato: 55 16 99746-8496";

  try {
    await client.query({
      tag: 'iq',
      attrs: {
        to: '@s.whatsapp.net',
        type: 'set',
        xmlns: 'status',
      },
      content: [
        {
          tag: 'status',
          attrs: {},
          content: Buffer.from(texto, 'utf-8'),
        },
      ],
    });

    return reply('✅ Recado alterado com sucesso! (Verifique no seu perfil)');
  } catch (error) {
    console.error('[SETRECADO] Erro:', error);
    return reply(`❌ Erro ao mudar recado.\n\nO WhatsApp pode estar bloqueando a ação temporariamente. Tente novamente mais tarde ou mude manualmente no celular.`);
  }
}

// =========================================
// COMANDO: !setnomeia <nome> (Dono)
// =========================================
export async function executeSetNomeIAGlobal(ctx) {
  const { reply, sender, q } = ctx;
  if (!isOwner(sender)) return reply('❌ Apenas o dono do bot pode usar este comando.');

  const nome = q.trim();
  if (!nome) return reply(`⚙️ Use: !setnomeia <nome>\nExemplo: !setnomeia Pikachu`);

  if (nome.length > 20) return reply('❌ O nome é muito longo (máximo 20 caracteres).');
  if (/\d/.test(nome)) return reply('❌ O nome não pode conter números.');

  setNomePadraoGlobal(nome);
  return reply(`✅ *NOME GLOBAL DA IA ALTERADO*\n\nO nome padrão da IA agora é *${nome}*.\n\nEle será aplicado a todos os grupos que não tenham um nome personalizado.`);
}

// =========================================
// FUNÇÃO AUXILIAR: Salva variável no config.js
// =========================================
async function salvarConfig(chave, valor, tipo = 'string') {
  const configPath = './src/config.js';
  try {
    let conteudo = fs.readFileSync(configPath, 'utf-8');
    const valorFormatado = tipo === 'boolean' ? valor : `"${valor}"`;

    if (conteudo.includes(`export let ${chave}`)) {
      const regex = new RegExp(`(export let ${chave} = ).*?(?=\\n)`, 's');
      conteudo = conteudo.replace(regex, `$1${valorFormatado}`);
    } else {
      const regexConst = new RegExp(`(export const ${chave} = ).*?(?=\\n)`, 's');
      conteudo = conteudo.replace(regexConst, `export let ${chave} = ${valorFormatado}`);
    }

    fs.writeFileSync(configPath, conteudo, 'utf-8');
  } catch (error) {
    console.error('[CONFIG] Erro:', error.message);
  }
    }

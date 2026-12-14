import fs from 'node:fs';
import { areJidsSameUser } from '@whiskeysockets/baileys'; 
import { PREFIX, BOT_NAME, GRUPO_SUPORTE, GEMINI_API_KEY } from './config.js';
import { getText, createReply } from './functions/helpers.js';
import { isOwner, isAdmin, getRealSender } from './functions/permissions.js';
import { temAluguelAtivo, getAluguelGlobal, aluguelPermite } from './functions/aluguel.js'; 
import { registrarGrupo, forcarSpawn } from './functions/pokemonSpawn.js';
import { lerConfig as lerAntiFlood } from './functions/antiflood.js';
import { verificarBonusDiario, incrementarMensagem, incrementarComando, incrementarFigurinha } from './functions/rpg.js';
import { getFotoComando, getCanal } from './functions/configGlobal.js';
import { getGrupo, estaMutado } from './functions/adminDB.js';
import { adicionarXP } from './functions/extrasDB.js';
import { logMensagem, logEvento, logErro } from './functions/logger.js';
import { estaEmHorarioOff } from './functions/horarioOff.js';
import { estaAtiva, registrarLeitura } from './functions/autoLeitura.js';
import { isAntiPVAtivo } from './functions/antipv.js';
import { isVIP, isVIPCommand } from './functions/vipDB.js';
import { getAFK, removeAFK, formatarTempoAFK } from './functions/afkDB.js';
import { getCustomCommand } from './functions/customCommandsDB.js';

// SISTEMAS GLOBAIS
import { getRespostaBotao, enviarBotoes, botaoResposta, botaoLista } from './functions/botoes.js';
import { verificarAntiPayment } from './functions/antipaymente.js';
import { processarIAGrupo } from './functions/iaGrupoCore.js';
import { adicionarXPLevel, isLevelAtivo } from './functions/levelDB.js';

// 🚨 IMPORTAÇÕES DAS PROTEÇÕES
import { verificarProtecoes } from './commands/protecao/protecao.js'; 
import { verificarAutomacoes } from './commands/protecao/automacao.js';

// 🚀 IMPORTS DOS ÍNDICES (Pastas organizadas)
import { comandosDono } from './commands/dono/index.js';
import { comandosVip } from './commands/vip/index.js';
import { comandosAdmin } from './commands/administradores/index.js';
import { comandosMenu } from './commands/menus/index.js';
import { comandosGlobal } from './commands/global/index.js';
import { comandosMembros } from './commands/membros/index.js';
import { comandosJogos } from './commands/jogos/index.js';
import { comandosProtecao } from './commands/protecao/index.js';
import { comandosDownloads } from './commands/downloads/index.js';
import { comandosIA } from './commands/ia/index.js';
import { comandosApis } from './commands/apis/index.js';

// ✅ IMPORTS ESPECÍFICOS (Para consertar o erro de ReferenceError)
import { isBotRestrito } from './commands/dono/owner.js';
import { estaNoModoIA, responderAutomatico } from './commands/ia/ia.js';

// =========================================
// 🗺️ MAPA UNIFICADO DE COMANDOS
// =========================================
const COMANDOS_MAP = {
  ...comandosDono,
  ...comandosVip,
  ...comandosAdmin,
  ...comandosMenu,
  ...comandosGlobal,
  ...comandosMembros,
  ...comandosJogos,
  ...comandosProtecao,
  ...comandosDownloads,
  ...comandosIA,
  ...comandosApis
};

// Lista automática para o sistema "Você quis dizer?"
const TODOS_OS_COMANDOS = Object.keys(COMANDOS_MAP);

// =========================================
// FUNÇÕES DE SIMILARIDADE (LEVENSHTEIN)
// =========================================
function levenshtein(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

function calcularSimilaridade(str1, str2) {
  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 100;
  const dist = levenshtein(str1, str2);
  return Math.round(((maxLen - dist) / maxLen) * 100);
}

function normalizarCmd(str) {
  return String(str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-_.]/g, '');
}

function temTransposicao(a, b) {
  if (a.length !== b.length || a.length < 3) return false;
  for (let i = 0; i < a.length - 1; i++) {
    if (a[i] !== b[i]) {
      return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
    }
  }
  return false;
}

const COMANDOS_SO_DONO = new Set([
  'say', 'reiniciar', 'resetcoins', 'resetrpg', 'addcmd', 'delcmd', 'atualizacao', 'botoff', 'boton', 'nick-dono', 'fotomenu',
  'setdelay', 'setlimite', 'antiflood', 'addcoins', 'rmcoins', 'definircmdfoto', 'rmcmdfoto', 'channel', 'canal', 'rmchannel', 'rmcanal',
  'horariooff', 'horario-off', 'auto-leitura', 'autoleitura', 'auto_leitura', 'antipv', 'setrecado', 'addvip', 'addcmdvip', 'rmcmdvip',
  'aluguel', 'aluguelglobal', 'listar_alugueis', 'limpar_alugueis', 'rg_aluguel', 'rm_aluguel', 'rn_aluguel', 'menudono',
  'entrar', 'sair', 'nuke', 'gerar_comando', 'setnomeia', 'modoia', 'personalidadeia', 'forcarraid', 'ativarraid', 'desativarraid',
  'ativarspawn', 'desativarspawn', 'spawn'
]);

function pontuarComando(digitado, cmd) {
  const a = normalizarCmd(digitado);
  const b = normalizarCmd(cmd);
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (temTransposicao(a, b)) return 92;
  let score = calcularSimilaridade(a, b);
  if (a.length >= 2 && b.startsWith(a)) score = Math.max(score, 70 + Math.min(a.length * 3, 20));
  if (a.length >= 3 && b.includes(a)) score = Math.max(score, 62);
  if (b.length >= 3 && a.startsWith(b)) score = Math.max(score, 65);
  return Math.min(score, 99);
}

function buscarComandosParecidos(digitado, { ehDono = false, ehVip = false, limite = 5 } = {}) {
  const vistos = new Set();
  const resultados = [];
  for (const cmd of TODOS_OS_COMANDOS) {
    const chave = normalizarCmd(cmd);
    if (vistos.has(chave)) continue;
    if (!ehDono && COMANDOS_SO_DONO.has(cmd)) continue;
    if (!ehDono && !ehVip && isVIPCommand(cmd)) continue;
    const similaridade = pontuarComando(digitado, cmd);
    const minimo = normalizarCmd(digitado).length <= 3 ? 60 : 50;
    if (similaridade >= minimo) {
      vistos.add(chave);
      resultados.push({ comando: cmd, similaridade });
    }
  }
  return resultados
    .sort((x, y) => y.similaridade - x.similaridade || x.comando.length - y.comando.length)
    .slice(0, limite);
}

// =========================================
// ANTI-FLOOD
// =========================================
const historicoComandos = {};
const avisosPrefixoVazio = {};
const avisosEnviados = {};

function podeUsarComando(sender, ehDono) {
  if (ehDono) return { permitido: true };
  const config = lerAntiFlood();
  if (!config.ativo) return { permitido: true };
  const agora = Date.now();
  const janela = config.janela * 1000;
  if (!historicoComandos[sender]) historicoComandos[sender] = [];
  historicoComandos[sender] = historicoComandos[sender].filter(t => agora - t < janela);
  if (historicoComandos[sender].length >= config.limite) {
    const tempoRestante = Math.ceil((janela - (agora - historicoComandos[sender][0])) / 1000);
    return { permitido: false, tempoRestante, config };
  }
  historicoComandos[sender].push(agora);
  return { permitido: true, config };
}

async function delayResposta(ehDono) {
  if (ehDono) return;
  const config = lerAntiFlood();
  if (!config.ativo) return;
  await new Promise(resolve => setTimeout(resolve, config.delay * 1000));
}

function getTipoMensagem(msg) {
  const m = msg.message;
  if (!m) return null;
  if (m.conversation || m.extendedTextMessage) return 'text';
  if (m.stickerMessage) return 'sticker';
  if (m.imageMessage) return 'image';
  if (m.videoMessage) return 'video';
  if (m.audioMessage) return 'audio';
  if (m.documentMessage) return 'document';
  return 'other';
}

async function chamarGemini(prompt, systemInstruction = '') {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const body = { contents: [{ parts: [{ text: prompt }] }] };
    if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    
    if (!res.ok) {
      console.log(`[GEMINI ERRO] Status: ${res.status} | Mensagem: ${data.error?.message}`);
      return null;
    }
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (e) { 
    console.log('[GEMINI ERRO] Falha na requisição:', e.message);
    return null; 
  }
}

// =========================================
// FUNÇÃO PRINCIPAL
// =========================================
export async function handleMessage(client, msg) {
  let body = getText(msg).trim();

  const respostaBotao = getRespostaBotao(msg);
  if (respostaBotao) {
    body = respostaBotao;
  }

  if (body && !body.startsWith(PREFIX) && respostaBotao) {
    body = PREFIX + body.replace(PREFIX, ''); 
  }

  let bodyLower = body.toLowerCase();

  const jid = msg.key.remoteJid;
  const sender = getRealSender(msg);
  const pushName = msg.pushName || 'Usuário';
  const isGroup = jid.endsWith('@g.us');

  if (isGroup) {
    const configGP = getGrupo(jid);
    
    if (configGP.antiBot) {
      const isBotMessage = msg.key.id.startsWith('BAE5') || msg.key.id.startsWith('3EB0');
      const isNotMe = !areJidsSameUser(sender, client.user.id);

      if (isBotMessage && isNotMe) {
        try {
          await client.groupParticipantsUpdate(jid, [sender], 'remove');
          await client.sendMessage(jid, { text: `🤖🚫 *ANTIBOT*\n\nUm bot foi detectado e removido automaticamente.` });
        } catch (e) {}
        return; 
      }
    }

    if (configGP.antiPayment) {
      const tratadaPayment = await verificarAntiPayment(client, msg);
      if (tratadaPayment) return; 
    }
  }

  if (!isGroup && isAntiPVAtivo()) {
    const ehDono = isOwner(sender);
    if (!ehDono) {
      try {
        await client.sendMessage(jid, { text: '🚫 *ANTI-PV ATIVADO*\n\nVocê foi bloqueado.' });
        await client.updateBlockStatus(sender, 'block');
      } catch (e) {}
      return;
    }
  }

  const tipoMsgAFK = getTipoMensagem(msg);
  const tiposQueRemovemAFK = ['text', 'sticker', 'image'];
  const ehCmdAfk = bodyLower === `${PREFIX}afk` || bodyLower.startsWith(`${PREFIX}afk `) || bodyLower === `${PREFIX}afklista`;

  if (!ehCmdAfk && tiposQueRemovemAFK.includes(tipoMsgAFK)) {
    const afkAnterior = getAFK(sender);
    if (afkAnterior) {
      removeAFK(sender);
      const tempo = formatarTempoAFK(afkAnterior.timestamp);
      try { await client.sendMessage(jid, { text: `👋 *BEM-VINDO(A) DE VOLTA!*\n\n@${sender.split('@')[0].split(':')[0]} voltou!\n⏱️ Ficou ausente por: *${tempo}*`, mentions: [sender] }, { quoted: msg }); } catch (e) {}
    }
  }

  if (!ehCmdAfk) {
    try {
      const ctxInfo = msg.message?.extendedTextMessage?.contextInfo || msg.message?.imageMessage?.contextInfo || msg.message?.videoMessage?.contextInfo || msg.message?.stickerMessage?.contextInfo || msg.message?.documentMessage?.contextInfo || msg.message?.audioMessage?.contextInfo || msg.message?.buttonsResponseMessage?.contextInfo || msg.message?.listResponseMessage?.contextInfo;
      let jidsParaChecar = [...new Set([...(ctxInfo?.mentionedJid || []), ctxInfo?.participant].filter(Boolean))];
      const afkEncontrados = [];
      for (let j of jidsParaChecar) {
        let afkData = getAFK(j);
        if (!afkData && j.endsWith('@lid')) {
          const senderAlt = msg?.key?.participantAlt || msg?.key?.remoteJidAlt;
          const numJ = j.split('@')[0].split(':')[0];
          const numSender = sender.split('@')[0].split(':')[0];
          if (senderAlt === j || numJ === numSender) { afkData = getAFK(sender); if (afkData) j = sender; }
        }
        if (afkData && !afkEncontrados.find(a => a.jid === j)) afkEncontrados.push({ jid: j, ...afkData });
      }
      if (afkEncontrados.length > 0) {
        let texto = `📴 *USUÁRIO(S) AFK*\n\n`;
        const mentions = [];
        for (const u of afkEncontrados) {
          texto += `👤 @${u.jid.split('@')[0].split(':')[0]}\n📝 Motivo: ${u.motivo}\n⏱️ Ausente há: *${formatarTempoAFK(u.timestamp)}*\n\n`;
          mentions.push(u.jid);
        }
        await client.sendMessage(jid, { text: texto.trim(), mentions }, { quoted: msg });
      }
    } catch (e) {}
  }

  if (isGroup && !ehCmdAfk) {
    const tratadaProtecao = await verificarProtecoes(client, msg, jid, sender);
    if (tratadaProtecao) return;

    const tratadaAutomacao = await verificarAutomacoes(client, msg, jid, sender);
    if (tratadaAutomacao) return;
  }

  const ehComando = body.startsWith(PREFIX);
  let nomeGrupo = isGroup ? 'Grupo' : 'Conversa Privada';
  if (isGroup) { try { nomeGrupo = (await client.groupMetadata(jid))?.subject || 'Grupo sem nome'; } catch (e) {} }
  const numeroAutor = sender.split('@')[0].split(':')[0];

  if (body && body.trim().length > 0) {
    logMensagem({ tipo: ehComando ? 'COMANDO' : 'MENSAGEM', autorNome: pushName, autorNumero: numeroAutor, grupoNome: nomeGrupo, grupoJid: jid, mensagem: body, isComando: ehComando });
    try {
      if (estaAtiva()) { registrarLeitura({ tipo: ehComando ? 'COMANDO' : 'MENSAGEM', autor: pushName, autorNumero: numeroAutor, grupoNome: nomeGrupo, grupoJid: jid, mensagem: body, isComando: ehComando }); try { await client.readMessages([msg.key]); } catch (e) {} }
    } catch (e) {}
  }

  if (sender && isGroup) {
    if (msg.message?.stickerMessage) incrementarFigurinha(sender);
    else incrementarMensagem(sender);

    if (isLevelAtivo(jid)) {
      let tipo = getTipoMensagem(msg); 
      
      if (['text', 'sticker', 'image'].includes(tipo)) {
        const resLevel = adicionarXPLevel(sender, jid, tipo);
        
        if (resLevel.subiu) {
          await client.sendMessage(jid, { 
            text: `🎉 *SUBIU DE NÍVEL!*\n\nParabéns @${sender.split('@')[0]}!\nVocê alcançou o nível *${resLevel.nivel}* e agora seu cargo é: *${resLevel.cargo}* 🚀`,
            mentions: [sender]
          }, { quoted: msg });
        }
      }
    }
  }

  if (isGroup) {
    const configGP = getGrupo(jid);
    if (estaMutado(jid, sender)) {
      try { await client.sendMessage(jid, { delete: msg.key }); } catch (e) {}
      if (body.startsWith(PREFIX)) try { await client.groupParticipantsUpdate(jid, [sender], 'remove'); } catch (e) {}
      return;
    }
    if (configGP.antiPalavrao && configGP.palavrasProibidas.length > 0) {
      if (configGP.palavrasProibidas.some(p => body.toLowerCase().includes(p))) {
        try { await client.sendMessage(jid, { delete: msg.key }); } catch (e) {}
        return;
      }
    }
    if (configGP.antiLink) {
      const regexLink = /(https?:\/\/|wa\.me\/|chat\.whatsapp\.com\/)[^\s]+/gi;
      if (regexLink.test(body)) {
        let meta = null; try { meta = await client.groupMetadata(jid); } catch (e) {}
        if (!isAdmin(sender, meta) && !isOwner(sender)) {
          try { await client.sendMessage(jid, { delete: msg.key }); } catch (e) {}
          await client.sendMessage(jid, { text: `🚫 @${sender.split('@')[0]}, links não são permitidos!`, mentions: [sender] });
          return;
        }
      }
    }
  }

  if (jid === GRUPO_SUPORTE && estaNoModoIA(sender) && !body.startsWith(PREFIX)) {
    await responderAutomatico(client, msg, sender, pushName, body);
    return;
  }

  if (isGroup && !body.startsWith(PREFIX)) {
    const resIA = await processarIAGrupo({
      client, msg, jid, body, pushName, sender, nomeGrupo, chamarGemini,
      agora: Date.now(), rng: Math.random
    });

    if (resIA.tratada) return; 

    if (resIA.comando) {
      body = resIA.comando;
      bodyLower = body.toLowerCase();
    }
  }

  if (bodyLower === 'prefixo' || bodyLower === 'prefixo?' || bodyLower === 'qual o prefixo') {
    await client.sendMessage(jid, { text: `🤖 O prefixo é: *${PREFIX}*` }, { quoted: msg });
    return;
  }

  if (!body.startsWith(PREFIX)) return;
  const input = body.slice(PREFIX.length).trim();

  if (!input) {
    const souDono = isOwner(sender);
    if (isBotRestrito() && !souDono) return;
    if (estaEmHorarioOff() && !souDono) return;
    if (getAluguelGlobal() && isGroup && !souDono && !aluguelPermite(jid)) return;

    if (Date.now() - (avisosPrefixoVazio[sender] || 0) < 8000) return;
    avisosPrefixoVazio[sender] = Date.now();

    try {
      await enviarBotoes(client, jid, {
        titulo: '🤔 Nenhum comando digitado',
        corpo: `Você digitou só o prefixo *${PREFIX}* e não escreveu nenhum comando.\n\nToque no botão abaixo para abrir o menu e ver tudo o que eu faço!`,
        rodape: '© Pikachu Bot',
        botoes: [botaoResposta('📜 Abrir menu', `${PREFIX}menu`)]
      }, msg);
    } catch {
      try {
        await client.sendMessage(jid, { text: `🤔 Você não digitou nenhum comando.\nUse *${PREFIX}menu* para ver a lista de comandos.` }, { quoted: msg });
      } catch (e) {}
    }
    return;
  }

  const [rawCommand, ...args] = input.split(/\s+/);
  const command = rawCommand.toLowerCase();
  const q = args.join(' ');

  incrementarComando(sender);
  adicionarXP(sender, 10);
  const ehDono = isOwner(sender);
  const verificado = podeUsarComando(sender, ehDono);
  
  if (!verificado.permitido) {
    if (Date.now() - (avisosEnviados[sender] || 0) > 10000) {
      avisosEnviados[sender] = Date.now();
      try { await client.sendMessage(jid, { text: `⚠️ *CALMA AÍ!*\nAguarde *${verificado.tempoRestante}s*.` }, { quoted: msg }); } catch (e) {}
    }
    return;
  }

  await delayResposta(ehDono);

  const fotoCmd = getFotoComando(command);
  const fotoExiste = fotoCmd && fs.existsSync(fotoCmd) ? fotoCmd : null;
  let ultimoTextoEnviado = null;
  const replyNormal = createReply(client, msg);

  const reply = async (text, extras = {}) => {
    if (extras.image) return replyNormal(text, extras);
    if (fotoExiste) { ultimoTextoEnviado = text; return null; }
    return replyNormal(text, extras);
  };

  if (isGroup) registrarGrupo(jid);

  const bonus = verificarBonusDiario(sender);
  if (bonus.recebeu) { try { await client.sendMessage(jid, { text: `🎁 *BÔNUS DIÁRIO!*\nVocê recebeu 125 coins!` }, { quoted: msg }); } catch (e) {} }

  if (getAluguelGlobal() && isGroup && !ehDono) {
    const comandosDonoPermitidos = ['aluguelglobal', 'aluguel', 'reiniciar', 'botoff', 'boton', 'setdelay', 'setlimite', 'antiflood', 'addcoins', 'rmcoins', 'addvip', 'addcmdvip', 'antispam', 'autofechar', 'atualizarbot', 'addcmd', 'delcmd', 'setnomeia', 'gerar_comando'];
    if (!comandosDonoPermitidos.includes(command) && !aluguelPermite(jid)) return;
  }

  if (isBotRestrito() && !ehDono) return;
  if (estaEmHorarioOff() && !ehDono) return;

  let groupMetadata = null;
  if (isGroup) { try { groupMetadata = await client.groupMetadata(jid); } catch (error) {} }

  const ctx = { client, msg, jid, sender, pushName, isGroup, groupMetadata, q, args, reply };

  // 🛑 TRAVAS DE SEGURANÇA
  if (comandosDono[command] && !ehDono) return reply('❌ Apenas o dono do bot pode usar este comando.');
  if (comandosVip[command] && !isVIP(sender) && !ehDono) return reply('❌ Este comando é exclusivo para usuários *VIP*!');

  const customResponse = getCustomCommand(command);
  if (customResponse) {
    return reply(customResponse);
  }

  // 🚀 EXECUÇÃO PELO MAPA DE COMANDOS
  const executor = COMANDOS_MAP[command];

  if (executor) {
    try {
      await executor(ctx);
    } catch (err) {
      console.error(`[ERRO NO COMANDO ${command}]`, err);
      logErro(`Erro no comando ${command}: ${err.message}`);
      reply('❌ Ocorreu um erro ao executar este comando.');
    }
  } else {
    // =========================================
    // SISTEMA "VOCÊ QUIS DIZER?" (BUSCA INTELIGENTE)
    // =========================================
    const matches = buscarComandosParecidos(command, { ehDono, ehVip: isVIP(sender) });
    const argsTxt = q ? ` ${q}` : '';
    const botaoMenu = botaoResposta('📜 Abrir menu', `${PREFIX}menu`);

    if (matches.length === 0) {
      if (command.length > 1) {
        try {
          await enviarBotoes(client, jid, {
            titulo: '❓ Comando não encontrado',
            corpo: `O comando *${PREFIX}${command}* não existe e não achei nenhum parecido.\n\nAbra o menu para ver os comandos disponíveis.`,
            rodape: '© Pikachu Bot',
            botoes: [botaoMenu]
          }, msg);
        } catch {
          await reply(`❓ O comando *${PREFIX}${command}* não existe. Use *${PREFIX}menu* para ver a lista.`);
        }
      }
      return;
    }

    const melhor = matches[0];
    const segundo = matches[1];
    const obvio = !segundo || (melhor.similaridade - segundo.similaridade) >= 15 || melhor.similaridade >= 90;

    if (obvio) {
      try {
        await enviarBotoes(client, jid, {
          titulo: '🤔 Comando não encontrado',
          corpo: `O comando *${PREFIX}${command}* não existe.\nVocê quis dizer *${PREFIX}${melhor.comando}*?\n\n📊 Coincidência: *${melhor.similaridade}%*`,
          rodape: '© Pikachu Bot',
          botoes: [
            botaoResposta(`✅ Usar ${PREFIX}${melhor.comando}`, `${PREFIX}${melhor.comando}${argsTxt}`),
            botaoMenu
          ]
        }, msg);
      } catch {
        await reply(`🤔 Você quis dizer *${PREFIX}${melhor.comando}*? (Coincidência: ${melhor.similaridade}%)`);
      }
      return;
    }

    const secoes = [
      {
        titulo: '🔍 𝘾𝙊𝙈𝘼𝙉𝘿𝙊𝙎 𝙋𝘼𝙍𝙀𝘾𝙄𝘿𝙊𝙎 ↴',
        linhas: matches.map(m => ({
          titulo: `${PREFIX}${m.comando}`,
          descricao: `Coincidência: ${m.similaridade}%`,
          tag: m.similaridade >= 60 ? 'Provável' : 'Opção',
          id: `${PREFIX}${m.comando}${argsTxt}`
        }))
      },
      {
        titulo: '📜 𝙊𝙐𝙏𝙍𝘼𝙎 𝙊𝙋𝘾̧𝑶̃𝑬𝙎 ↴',
        linhas: [{ titulo: `${PREFIX}menu`, descricao: 'Ver todos os comandos', tag: 'Menu', id: `${PREFIX}menu` }]
      }
    ];

    try {
      await enviarBotoes(client, jid, {
        titulo: '🤔 Comando não encontrado',
        corpo: `O comando *${PREFIX}${command}* não existe.\n\nVocê quis dizer um desses abaixo?`,
        rodape: '© Pikachu Bot',
        botoes: [botaoLista('『 𝑽𝑬𝑹 𝑶𝑷𝑪̧𝑶̃𝑬𝑺 』', secoes)]
      }, msg);
    } catch {
      await reply(`🤔 Comando não encontrado. Opções parecidas:\n` + matches.map(m => `• ${PREFIX}${m.comando} (${m.similaridade}%)`).join('\n') + `\n\nOu use *${PREFIX}menu*.`);
    }
  }

  if (fotoExiste && ultimoTextoEnviado) {
    try {
      const canal = getCanal();
      const payload = { image: fs.readFileSync(fotoExiste), caption: ultimoTextoEnviado };
      if (canal && canal.id) {
        payload.contextInfo = { forwardingScore: 999, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: canal.id, newsletterName: canal.nome || 'Canal', serverMessageId: -1 } };
      }
      await client.sendMessage(jid, payload, { quoted: msg });
    } catch (e) {}
  }
  }

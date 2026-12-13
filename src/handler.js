import fs from 'node:fs';
import { areJidsSameUser } from '@whiskeysockets/baileys'; 
import { PREFIX, BOT_NAME, GRUPO_SUPORTE, GEMINI_API_KEY } from './config.js';
import { getText, createReply } from './functions/helpers.js';
import { isOwner, isAdmin, getRealSender } from './functions/permissions.js';
import { temAluguelAtivo, getAluguelGlobal, aluguelPermite } from './functions/aluguel.js'; 
import { registrarGrupo } from './functions/pokemonSpawn.js';
import { lerConfig as lerAntiFlood } from './functions/antiflood.js';
import { verificarBonusDiario, incrementarMensagem, incrementarComando, incrementarFigurinha } from './functions/rpg.js';
import { getFotoComando, getCanal } from './functions/configGlobal.js';
import { getGrupo, estaMutado } from './functions/adminDB.js';
import { adicionarXP } from './functions/extrasDB.js';
import { logMensagem, logEvento, logErro } from './functions/logger.js';
import { estaEmHorarioOff } from './functions/horarioOff.js';
import { estaAtiva, registrarLeitura } from './functions/autoLeitura.js';
import { isAntiPVAtivo } from './functions/antipv.js';
import { isVIP } from './functions/vipDB.js';
import { getAFK, removeAFK, formatarTempoAFK } from './functions/afkDB.js';
import { getCustomCommand } from './functions/customCommandsDB.js';

// SISTEMAS GLOBAIS
import { getRespostaBotao } from './functions/botoes.js';
import { verificarAntiPayment } from './functions/antipaymente.js';
import { processarIAGrupo } from './functions/iaGrupoCore.js';
import { adicionarXPLevel, isLevelAtivo } from './functions/levelDB.js';
import { verificarProtecoes } from './commands/protecao/protecao.js'; // Ajuste o caminho se necessario
import { verificarAutomacoes } from './commands/protecao/automacao.js'; // Ajuste o caminho se necessario

// 🚀 IMPORTS DOS NOVOS ÍNDICES (Pastas organizadas)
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

// 🗺️ MAPA UNIFICADO DE COMANDOS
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

// =========================================
// ANTI-FLOOD
// =========================================
const historicoComandos = {};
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
    if (!res.ok) return null;
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (e) { return null; }
}

// =========================================
// FUNÇÃO PRINCIPAL
// =========================================
export async function handleMessage(client, msg) {
  let body = getText(msg).trim();
  const respostaBotao = getRespostaBotao(msg);
  if (respostaBotao) body = respostaBotao;

  if (body && !body.startsWith(PREFIX) && respostaBotao) {
    body = PREFIX + body.replace(PREFIX, ''); 
  }

  let bodyLower = body.toLowerCase();
  const jid = msg.key.remoteJid;
  const sender = getRealSender(msg);
  const pushName = msg.pushName || 'Usuário';
  const isGroup = jid.endsWith('@g.us');

  // 🚨 VERIFICAÇÃO ANTI-PAYMENT E ANTIBOT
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

  if (!isGroup && isAntiPVAtivo() && !isOwner(sender)) {
    try {
      await client.sendMessage(jid, { text: '🚫 *ANTI-PV ATIVADO*\n\nVocê foi bloqueado.' });
      await client.updateBlockStatus(sender, 'block');
    } catch (e) {}
    return;
  }

  // AFK SYSTEM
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

  // MENCIONAR AFK
  if (!ehCmdAfk) {
    try {
      const ctxInfo = msg.message?.extendedTextMessage?.contextInfo || msg.message?.imageMessage?.contextInfo;
      let jidsParaChecar = [...new Set([...(ctxInfo?.mentionedJid || []), ctxInfo?.participant].filter(Boolean))];
      const afkEncontrados = [];
      for (let j of jidsParaChecar) {
        let afkData = getAFK(j);
        if (afkData) afkEncontrados.push({ jid: j, ...afkData });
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

  // 🛡️ VERIFICAÇÕES AUTOMÁTICAS
  if (isGroup && !ehCmdAfk) {
    if (await verificarProtecoes(client, msg, jid, sender)) return;
    if (await verificarAutomacoes(client, msg, jid, sender)) return;
  }

  const ehComando = body.startsWith(PREFIX);
  let nomeGrupo = isGroup ? 'Grupo' : 'Conversa Privada';
  if (isGroup) { try { nomeGrupo = (await client.groupMetadata(jid))?.subject || 'Grupo sem nome'; } catch (e) {} }
  const numeroAutor = sender.split('@')[0].split(':')[0];

  // LOGS E LEITURA
  if (body && body.trim().length > 0) {
    logMensagem({ tipo: ehComando ? 'COMANDO' : 'MENSAGEM', autorNome: pushName, autorNumero: numeroAutor, grupoNome: nomeGrupo, grupoJid: jid, mensagem: body, isComando: ehComando });
    try {
      if (estaAtiva()) { 
        registrarLeitura({ tipo: ehComando ? 'COMANDO' : 'MENSAGEM', autor: pushName, autorNumero: numeroAutor, grupoNome: nomeGrupo, grupoJid: jid, mensagem: body, isComando: ehComando }); 
        try { await client.readMessages([msg.key]); } catch (e) {} 
      }
    } catch (e) {}
  }

  // LEVEL SYSTEM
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

  // MUTE E PALAVRÕES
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

  // IA DO GRUPO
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
  if (!input) return;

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
    if (!aluguelPermite(jid)) return;
  }

  if (estaEmHorarioOff() && !ehDono) return;

  let groupMetadata = null;
  if (isGroup) { try { groupMetadata = await client.groupMetadata(jid); } catch (error) {} }

  const ctx = { client, msg, jid, sender, pushName, isGroup, groupMetadata, q, args, reply };

  // 🛑 BLOQUEIO DE DONO
  if (comandosDono[command] && !ehDono) {
    return reply('❌ Apenas o dono do bot pode usar este comando.');
  }

  // 🛑 BLOQUEIO VIP
  if (comandosVip[command] && !isVIP(sender) && !ehDono) {
    return reply('❌ Este comando é exclusivo para usuários *VIP*!');
  }

  // COMANDOS PERSONALIZADOS (Custom)
  const customResponse = getCustomCommand(command);
  if (customResponse) {
    return reply(customResponse);
  }

  // 🚀 EXECUÇÃO DO COMANDO ATRAVÉS DO MAPA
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
    // SISTEMA "VOCÊ QUIS DIZER?" (BUSCA)
    // =========================================
    if (command.length > 1) {
      const matches = TODOS_OS_COMANDOS.map(cmd => ({
        comando: cmd,
        similaridade: calcularSimilaridade(command, cmd)
      }))
      .filter(m => m.similaridade >= 40)
      .sort((a, b) => b.similaridade - a.similaridade)
      .slice(0, 5);

      if (matches.length > 0) {
        const melhor = matches[0];
        if (matches.length === 1 || (matches.length > 1 && (melhor.similaridade - matches[1].similaridade) >= 15)) {
          await reply(`🤔 Você quis dizer *${PREFIX}${melhor.comando}*? (Coincidência: ${melhor.similaridade}%)`);
        } else {
          await reply(`🤔 Comando não encontrado. Opções parecidas:\n` + matches.map(m => `• ${PREFIX}${m.comando} (${m.similaridade}%)`).join('\n'));
        }
      }
    }
  }

  // ENVIAR FOTO DO COMANDO (Se configurado)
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

import { isAdmin, isOwner } from '../../functions/permissions.js';
import {
  getGrupo,
  setAntiPalavrao,
  addPalavra,
  delPalavra,
  setBemVindo,
  setLegendaBV,
  setFotoBV,
  setBotSoAdmins,
  setAntiFake,
  setAntiBot,
  setAntiPayment,
  mutarUsuario,
  desmutarUsuario,
  adicionarWarn,
  removerWarn,
  limparWarns,
  getWarns,
  listarWarns,
  salvarGrupo,
  lerDB,
  salvarDB
} from '../../functions/adminDB.js';
import fs from 'node:fs';
import path from 'node:path';

function temPermissao(ctx) {
  const { sender, groupMetadata } = ctx;
  return isAdmin(sender, groupMetadata) || isOwner(sender);
}

// Helper: reagir à mensagem do comando
async function reagir(ctx, emoji) {
  try {
    const { client, msg } = ctx;
    ligarVigia(client);
    if (!client || !msg) return;
    await client.sendMessage(msg.key.remoteJid, {
      react: { text: emoji, key: msg.key }
    });
  } catch { /* ignora falhas */ }
}

// =========================================
// ANTI-BOT: DETECÇÃO E VARREDURA
// =========================================
const comandos = new Map();   // id do comando -> hora em que chegou
const respostas = new Map();  // grupo|autor -> quantas respostas instantâneas
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// "5511999:12@s.whatsapp.net" -> "5511999@s.whatsapp.net"
const limpar = (jid = '') => jid.replace(/:\d+(?=@)/, '');

// Grupos novos usam @lid, por isso compara todos os identificadores
const idsDe = (p) => [p.id, p.lid, p.jid, p.phoneNumber].filter(Boolean).map(limpar);
const acharMembro = (meta, jid) => meta.participants.find((p) => idsDe(p).includes(limpar(jid)));

function protegido(client, meta, jid) {
  const p = acharMembro(meta, jid);
  const ids = p ? idsDe(p) : [limpar(jid)];
  const eu = [client.user?.id, client.user?.lid].filter(Boolean).map(limpar);
  return Boolean(p?.admin) || ids.some((i) => eu.includes(i) || isOwner(i) || isAdmin(i, meta));
}

function abrir(message = {}) {
  const dentro = message.ephemeralMessage?.message
    || message.viewOnceMessage?.message
    || message.viewOnceMessageV2?.message
    || message.documentWithCaptionMessage?.message;
  return dentro ? abrir(dentro) : message;
}

function anotarComando(msg) {
  const m = abrir(msg.message);
  const texto = m.conversation || m.extendedTextMessage?.text || '';
  if (!/^[!./#]\s?\w/.test(texto)) return;
  const agora = Date.now();
  const grupo = msg.key.remoteJid;
  const autor = limpar(msg.key.participant || '');
  comandos.set(msg.key.id, { hora: agora, grupo, autor });
  for (const [id, c] of comandos) if (agora - c.hora > 60000) comandos.delete(id);
}

function motivoSuspeita(msg, grupo, autor) {
  const m = abrir(msg.message);
  const contexto = Object.values(m).find((v) => v?.contextInfo)?.contextInfo;
  const texto = m.conversation || m.extendedTextMessage?.text || '';
  const agora = Date.now();

  // 1) ID típico de Baileys antigo
  if (msg.key.id.startsWith('BAE5') && msg.key.id.length === 16) return 'ID de biblioteca de bot';

  // 2) Botões e listas, que um usuário comum não consegue criar
  if (!contexto?.isForwarded &&
      (m.buttonsMessage || m.listMessage || m.templateMessage || m.interactiveMessage)) {
    return 'enviou botões ou lista';
  }

  const legenda = texto || m.imageMessage?.caption || m.videoMessage?.caption || '';
  const menu = !contexto?.isForwarded && /[╭╮╰╯┃│┏┓┗┛║╔╚]/.test(legenda);
  const idDeApi = /^(3EB0|BAE5)/i.test(msg.key.id);
  const hora = comandos.get(contexto?.stanzaId)?.hora;

  // 3) Menu desenhado, enviado por API ou WhatsApp Web
  if (menu && idDeApi) return 'enviou menu de bot';

  // 4) Respondeu um comando em até 10 segundos usando API ou Web
  if (hora && agora - hora < 10000 && idDeApi) return 'respondeu um comando como bot';

  // 5) Lista com vários comandos (menu sem desenho)
  if (idDeApi && !contexto?.isForwarded && (legenda.match(/^\W{0,4}[!./#]\w+/gm) || []).length >= 4) {
    return 'enviou lista de comandos';
  }

  // 6) Texto longo logo após o comando de outra pessoa, mesmo sem marcar
  const logoApos = [...comandos.values()].some(
    (c) => c.grupo === grupo && c.autor !== autor && agora - c.hora < 6000
  );
  if (idDeApi && logoApos) {
    if (legenda.length > 80 || legenda.split('\n').length >= 4) return 'respondeu comando com texto automático';
    const chave = `${grupo}|${autor}|curta`;
    respostas.set(chave, (respostas.get(chave) || 0) + 1);
    if (respostas.get(chave) >= 3) return 'sempre responde logo após comandos';
  }

  // 7) Respondeu marcando o comando em menos de 5 segundos, duas vezes
  if (hora && agora - hora < 5000) {
    const chave = `${grupo}|${autor}`;
    respostas.set(chave, (respostas.get(chave) || 0) + 1);
    if (respostas.get(chave) >= 2) return 'responde comandos instantaneamente';
  }
  return null;
}

async function banir(client, grupo, jid) {
  try {
    const [r] = await client.groupParticipantsUpdate(grupo, [jid], 'remove');
    if (r?.status && String(r.status) !== '200') return false;
    const g = getGrupo(grupo);
    delete g.botsSuspeitos?.[jid];
    salvarGrupo(grupo, g);
    const db = lerDB();
    db.listaNegra = [...new Set([...(db.listaNegra || []), limpar(jid)])];
    salvarDB(db);
    return true;
  } catch (e) {
    console.error('[antibot] erro ao remover:', e?.message);
    return false;
  }
}

// Vigia todas as mensagens, sem precisar mexer no arquivo principal
const vigiados = new WeakSet();

function ligarVigia(client) {
  if (!client?.ev || vigiados.has(client.ev)) return;
  vigiados.add(client.ev);
  client.ev.on('group-participants.update', async ({ id, participants, action }) => {
    if (action !== 'add') return;
    try {
      if (!getGrupo(id).antiBot) return;
      const meta = await client.groupMetadata(id);
      for (const p of participants) {
        const jid = typeof p === 'string' ? p : p.id;
        const membro = acharMembro(meta, jid);
        const ids = membro ? idsDe(membro) : [limpar(jid)];
        const negra = lerDB().listaNegra || [];
        if (!ids.some((i) => negra.includes(i)) || protegido(client, meta, jid)) continue;
        if (await banir(client, id, limpar(jid))) {
          await client.sendMessage(id, { text: '🤖 Bot já conhecido removido na entrada.' });
        }
      }
    } catch (e) {
      console.error('[antibot] entrada:', e?.message);
    }
  });
  client.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      try {
        await verificarBot(client, msg);
      } catch (e) {
        console.error('[antibot]', e?.message);
      }
    }
  });
}

async function verificarBot(client, msg) {
  const grupo = msg.key.remoteJid;
  const autor = limpar(msg.key.participant || '');
  if (!grupo?.endsWith('@g.us') || !msg.message) return;
  anotarComando(msg);
  if (!autor || msg.key.fromMe) return;
  if (Date.now() / 1000 - Number(msg.messageTimestamp) > 30) return;

  const motivo = motivoSuspeita(msg, grupo, autor);
  if (!motivo) return;
  const meta = await client.groupMetadata(grupo);
  if (protegido(client, meta, autor)) return;

  const g = getGrupo(grupo);
  g.botsSuspeitos = { ...g.botsSuspeitos, [autor]: motivo };
  salvarGrupo(grupo, g);

  if (!g.antiBot || !(await banir(client, grupo, autor))) return;
  await client.sendMessage(grupo, {
    text: `🤖 Bot removido: @${autor.split('@')[0]}\nMotivo: ${motivo}`,
    mentions: [autor]
  });
}

async function analisarOuBanir(ctx, banirAgora) {
  const { client, msg, reply, groupMetadata } = ctx;
  const c = msg.message?.extendedTextMessage?.contextInfo;
  if (!c?.participant) return reply('❌ Responda a mensagem do bot com este comando.');

  const grupo = msg.key.remoteJid;
  const alvo = limpar(c.participant);
  if (banirAgora) {
    if (protegido(client, groupMetadata, alvo)) return reply('❌ Não removo admin, dono ou eu mesmo.');
    const ok = await banir(client, grupo, alvo);
    return reply(ok ? '🔨 Bot removido.' : '❌ Não consegui remover. Verifique se sou admin.');
  }

  return reply(
    `🔬 *ANÁLISE*\nID: ${c.stanzaId}\nTamanho: ${c.stanzaId?.length}\n` +
    `Tipo: ${Object.keys(abrir(c.quotedMessage || {})).join(', ')}\n` +
    `Admin ou protegido: ${protegido(client, groupMetadata, alvo) ? 'sim' : 'não'}`
  );
}

async function procurarBots(ctx) {
  const { client, msg, groupMetadata } = ctx;
  const grupo = msg.key.remoteJid;
  const suspeitos = { ...getGrupo(grupo).botsSuspeitos };
  for (const j of lerDB().listaNegra || []) suspeitos[j] = 'lista negra';
  const membros = groupMetadata.participants;
  const aviso = await client.sendMessage(grupo, { text: '🔎 Procurando bots intrusos no grupo... 0%' });
  const editar = (text) => client.sendMessage(grupo, { text, edit: aviso.key });

  const achados = [];
  let ultimo = 0;
  for (let i = 0; i < membros.length; i++) {
    const alvo = Object.keys(suspeitos).find((j) => idsDe(membros[i]).includes(j));
    if (alvo && !protegido(client, groupMetadata, alvo)) achados.push(alvo);

    const pct = Math.floor(((i + 1) / membros.length) * 10) * 10;
    if (pct > ultimo) {
      ultimo = pct;
      await editar(`🔎 Procurando bots intrusos...\nVerificação ${pct}% já feita`);
      await esperar(700);
    }
  }

  let banidos = 0;
  for (const [i, jid] of achados.entries()) {
    await editar(`🔨 Banindo bot ${i + 1} de ${achados.length}...`);
    if (await banir(client, grupo, jid)) banidos++;
    await esperar(1500);
  }

  await editar(
    `✅ Verificação 100% concluída\n👥 Membros: ${membros.length}\n` +
    `🤖 Suspeitos: ${achados.length}\n🔨 Banidos: ${banidos}` +
    (banidos < achados.length ? '\n⚠️ Falha em alguns. Verifique se sou admin.' : '')
  );
}

// =========================================
// COMANDO: !antipayment
// =========================================
export async function executeAntiPayment(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const arg = q.trim().toLowerCase();
  const jid = msg.key.remoteJid;

  if (arg === 'on' || arg === '1') {
    setAntiPayment(jid, true);
    await reagir(ctx, '💰');
    return reply('✅ *ANTI-PAYMENT ATIVADO*\n\nQualquer tentativa de enviar pedido de dinheiro/pagamento fará o bot banir o autor e fechar o grupo temporariamente.');
  }
  if (arg === 'off' || arg === '0') {
    setAntiPayment(jid, false);
    await reagir(ctx, '🔓');
    return reply('🔓 *ANTI-PAYMENT DESATIVADO*');
  }

  const g = getGrupo(jid);
  await reagir(ctx, '💳');
  return reply(`⚙️ *ANTI-PAYMENT*\nStatus: ${g.antiPayment ? '✅ ATIVADO' : '❌ DESATIVADO'}\n\nUse: !antipayment on/off`);
}

// =========================================
// COMANDO: !antibot on/off
// =========================================
export async function executeAntiBot(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Este comando só funciona em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const arg = q.trim().toLowerCase();
  const jid = msg.key.remoteJid;

  if (arg === 'analisar' || arg === 'banir') return analisarOuBanir(ctx, arg === 'banir');
  if (arg.startsWith('liberar')) {
    const numero = arg.replace(/\D/g, '');
    if (!numero) return reply('❌ Use: !antibot liberar @user');
    const db = lerDB();
    db.listaNegra = (db.listaNegra || []).filter((j) => !j.startsWith(numero + '@'));
    salvarDB(db);
    return reply('✅ Removido da lista negra.');
  }
  if (arg === 'procurar') {
    await reagir(ctx, '🔎');
    return procurarBots(ctx);
  }
  if (arg === 'on') {
    setAntiBot(jid, true);
    await reagir(ctx, '🤖');
    await reply('🚩 *ANTIBOT ATIVADO*\n\nBots conhecidos são removidos na entrada. Os outros, quando forem detectados.');
    return procurarBots(ctx);
  }
  if (arg === 'off') {
    setAntiBot(jid, false);
    await reagir(ctx, '🔕');
    return reply('🔕 *ANTIBOT DESATIVADO*\n\nO bot não vai mais remover outros bots.');
  }

  const g = getGrupo(jid);
  await reagir(ctx, '🛡️');
  return reply(
    `⚙️ *CONFIGURAR ANTIBOT*\n\n` +
    `Status atual: ${g.antiBot ? '✅ ATIVADO' : '❌ DESATIVADO'}\n\n` +
    `Use:\n*/antibot on* - Para ativar\n*/antibot off* - Para desativar\n*/antibot procurar* - Para varrer o grupo\n*/antibot analisar* - Respondendo o bot\n*/antibot banir* - Respondendo o bot`
  );
}

// =========================================
// ANTI-PALAVRÃO
// =========================================
export async function executeAntiPalavrao(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Este comando só funciona em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const arg = q.trim().toLowerCase();
  const jid = msg.key.remoteJid;

  if (arg === 'on') {
    setAntiPalavrao(jid, true);
    await reagir(ctx, '🤬');
    return reply('✅ *ANTI-PALAVRÃO ATIVADO*');
  }
  if (arg === 'off') {
    setAntiPalavrao(jid, false);
    await reagir(ctx, '🔓');
    return reply('🔓 *ANTI-PALAVRÃO DESATIVADO*');
  }

  const g = getGrupo(jid);
  await reagir(ctx, '🔞');
  return reply(
    `⚙️ *ANTI-PALAVRÃO*\n\n` +
    `Status: ${g.antiPalavrao ? '🔒 ATIVADO' : '🔓 DESATIVADO'}\n` +
    `Palavras: ${g.palavrasProibidas.length}`
  );
}

export async function executeAddPalavra(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }
  if (!q.trim())         { await reagir(ctx, '❓'); return reply('❌ Use: !addpalavra <palavra>'); }

  const add = addPalavra(msg.key.remoteJid, q.trim());
  await reagir(ctx, add ? '📝' : '⚠️');
  return reply(add ? `✅ Palavra *${q.trim()}* adicionada.` : `⚠️ Já está na lista.`);
}

export async function executeDelPalavra(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }
  if (!q.trim())         { await reagir(ctx, '❓'); return reply('❌ Use: !delpalavra <palavra>'); }

  const del = delPalavra(msg.key.remoteJid, q.trim());
  await reagir(ctx, del ? '🗑️' : '⚠️');
  return reply(del ? `🗑️ Palavra *${q.trim()}* removida.` : `⚠️ Não está na lista.`);
}

export async function executeListaPalavras(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const g = getGrupo(msg.key.remoteJid);
  if (g.palavrasProibidas.length === 0) {
    await reagir(ctx, '📭');
    return reply('📋 Lista vazia.');
  }

  let texto = `📋 *PALAVRAS PROIBIDAS*\n\n`;
  g.palavrasProibidas.forEach((p, i) => { texto += `${i + 1}. ${p}\n`; });
  await reagir(ctx, '📋');
  return reply(texto);
}

// =========================================
// BEM-VINDO
// =========================================
export async function executeBemVindo(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const arg = q.trim().toLowerCase();
  const jid = msg.key.remoteJid;

  if (arg === 'on') {
    setBemVindo(jid, true);
    await reagir(ctx, '👋');
    return reply('✅ *BEM-VINDO ATIVADO*');
  }
  if (arg === 'off') {
    setBemVindo(jid, false);
    await reagir(ctx, '🔓');
    return reply('🔓 *BEM-VINDO DESATIVADO*');
  }

  const g = getGrupo(jid);
  await reagir(ctx, '🎉');
  return reply(
    `⚙️ *BEM-VINDO*\n\n` +
    `Status: ${g.bemVindo ? '✅ ATIVADO' : '❌ DESATIVADO'}\n` +
    `Legenda: ${g.legendaBV}`
  );
}

export async function executeSetLegenda(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }
  if (!q.trim())         { await reagir(ctx, '❓'); return reply(`❌ Use: !setlegenda <texto>\n💡 {nome} e {grupo}`); }

  setLegendaBV(msg.key.remoteJid, q.trim());
  await reagir(ctx, '📝');
  return reply(`✅ Legenda definida.`);
}

export async function executeSetFotoBV(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const img = quoted?.imageMessage || msg.message?.imageMessage;

  if (!img) { await reagir(ctx, '🖼️'); return reply('❌ Marque uma foto com o comando.'); }

  try {
    const { downloadContentFromMessage } = await import('@whiskeysockets/baileys');
    const stream = await downloadContentFromMessage(img, 'image');

    let buffer = Buffer.from([]);
    for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

    const dir = './src/assets/bemvindo';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const caminho = path.join(dir, `${msg.key.remoteJid.replace(/[^0-9]/g, '')}.jpg`);
    fs.writeFileSync(caminho, buffer);
    setFotoBV(msg.key.remoteJid, caminho);

    await reagir(ctx, '🖼️');
    return reply('✅ Foto de boas-vindas definida!');
  } catch (e) {
    await reagir(ctx, '❌');
    return reply('❌ Erro ao salvar a foto.');
  }
}

// =========================================
// ABRIR / FECHAR
// =========================================
export async function executeAbrir(ctx) {
  const { reply, client, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  try {
    await client.groupSettingUpdate(msg.key.remoteJid, 'not_announcement');
    await reagir(ctx, '🔓');
    return reply('🔓 *GRUPO ABERTO*');
  } catch (e) {
    await reagir(ctx, '❌');
    return reply('❌ Erro. Verifique se sou admin.');
  }
}

export async function executeFechar(ctx) {
  const { reply, client, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  try {
    await client.groupSettingUpdate(msg.key.remoteJid, 'announcement');
    await reagir(ctx, '🔒');
    return reply('🔒 *GRUPO FECHADO*');
  } catch (e) {
    await reagir(ctx, '❌');
    return reply('❌ Erro. Verifique se sou admin.');
  }
}

// =========================================
// CHAMAR ADMINS
// =========================================
export async function executeChamarAdmins(ctx) {
  const { reply, isGroup, groupMetadata, pushName } = ctx;
  if (!isGroup) { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }

  const admins = groupMetadata.participants
    .filter(p => p.admin === 'admin' || p.admin === 'superadmin')
    .map(p => p.id);

  if (admins.length === 0) { await reagir(ctx, '😴'); return reply('❌ Nenhum admin.'); }

  const mentionsTexto = admins.map(a => `@${a.split('@')[0]}`).join(' ');
  await reagir(ctx, '🚨');
  return reply(
    `🚨 *CHAMANDO ADMINS*\n\n👤 Por: ${pushName}\n📣 ${mentionsTexto}`,
    { mentions: admins }
  );
}

// =========================================
// MUTE
// =========================================
export async function executeMute(ctx) {
  const { reply, msg, isGroup, groupMetadata } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentions.length === 0) { await reagir(ctx, '❓'); return reply('❌ Marque alguém! Ex: !mute @user'); }

  const alvo = mentions[0];
  const participante = groupMetadata.participants.find(p => p.id === alvo);

  if (participante?.admin) { await reagir(ctx, '🛡️'); return reply('❌ Não posso mutar um admin.'); }
  if (isOwner(alvo))       { await reagir(ctx, '👑'); return reply('❌ Não posso mutar o dono do bot.'); }

  mutarUsuario(msg.key.remoteJid, alvo);
  await reagir(ctx, '🔇');
  return reply(
    `🔇 *USUÁRIO MUTADO*\n\n👤 @${alvo.split('@')[0]}\n⚠️ Comandos = BAN.`,
    { mentions: [alvo] }
  );
}

export async function executeDesmute(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentions.length === 0) { await reagir(ctx, '❓'); return reply('❌ Marque alguém! Ex: !desmute @user'); }

  const alvo = mentions[0];
  desmutarUsuario(msg.key.remoteJid, alvo);
  await reagir(ctx, '🔊');
  return reply(`🔊 @${alvo.split('@')[0]} desmutado.`, { mentions: [alvo] });
}

// =========================================
// SORTEIO
// =========================================
export const sorteiosAtivos = {};

export async function executeSorteio(ctx) {
  const { reply, msg, q, isGroup, sender } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const jid = msg.key.remoteJid;

  if (q.trim().toLowerCase() === 'entrar') {
    if (!sorteiosAtivos[jid]) { await reagir(ctx, '❌'); return reply('❌ Nenhum sorteio ativo.'); }
    if (sorteiosAtivos[jid].participantes.includes(sender)) {
      await reagir(ctx, '⚠️');
      return reply('⚠️ Já está participando!');
    }
    sorteiosAtivos[jid].participantes.push(sender);
    await reagir(ctx, '🎟️');
    return reply(`✅ Entrou! Total: ${sorteiosAtivos[jid].participantes.length}`);
  }

  if (q.trim().toLowerCase() === 'sortear') {
    if (!sorteiosAtivos[jid]) { await reagir(ctx, '❌'); return reply('❌ Nenhum sorteio ativo.'); }
    const lista = sorteiosAtivos[jid].participantes;
    if (lista.length === 0) { await reagir(ctx, '😴'); return reply('❌ Ninguém participou.'); }

    const vencedor = lista[Math.floor(Math.random() * lista.length)];
    const premio = sorteiosAtivos[jid].premio;
    delete sorteiosAtivos[jid];

    await reagir(ctx, '🏆');
    return reply(
      `🎉 *SORTEIO FINALIZADO!*\n\n🎁 ${premio}\n🏆 @${vencedor.split('@')[0]}`,
      { mentions: [vencedor] }
    );
  }

  if (!q.trim()) { await reagir(ctx, '❓'); return reply(`❌ Use: !sorteio <prêmio>`); }

  sorteiosAtivos[jid] = { premio: q.trim(), participantes: [], criadoPor: sender };
  await reagir(ctx, '🎉');
  return reply(
    `🎉 *SORTEIO INICIADO!*\n\n🎁 Prêmio: ${q.trim()}\n💡 !sorteio entrar\n🎯 !sorteio sortear`
  );
}

// =========================================
// BOT SÓ ADMINS
// =========================================
export async function executeBotAdm(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const arg = q.trim().toLowerCase();
  const jid = msg.key.remoteJid;

  if (arg === 'on') {
    setBotSoAdmins(jid, true);
    await reagir(ctx, '🔒');
    return reply('🔒 *BOT SÓ PARA ADMINS ATIVADO*');
  }
  if (arg === 'off') {
    setBotSoAdmins(jid, false);
    await reagir(ctx, '🔓');
    return reply('🔓 *BOT LIBERADO*');
  }

  const g = getGrupo(jid);
  await reagir(ctx, '🤖');
  return reply(`⚙️ Status: ${g.botSoAdmins ? '🔒 ATIVADO' : '🔓 DESATIVADO'}`);
}

// =========================================
// ANTI-FAKE
// =========================================
export async function executeAntiFake(ctx) {
  const { reply, msg, q, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const arg = q.trim().toLowerCase();
  const jid = msg.key.remoteJid;

  if (arg === 'on') {
    setAntiFake(jid, true);
    await reagir(ctx, '🕵️');
    return reply('✅ *ANTI-FAKE ATIVADO*');
  }
  if (arg === 'off') {
    setAntiFake(jid, false);
    await reagir(ctx, '🔓');
    return reply('🔓 *ANTI-FAKE DESATIVADO*');
  }

  const g = getGrupo(jid);
  await reagir(ctx, '🎭');
  return reply(`⚙️ Status: ${g.antiFake ? '✅ ATIVADO' : '❌ DESATIVADO'}`);
}

// =========================================
// ADVERTÊNCIAS (WARNS)
// =========================================
export async function executeAdvertir(ctx) {
  const { reply, client, msg, q, isGroup, groupMetadata, pushName } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentions.length === 0) { await reagir(ctx, '❓'); return reply(`⚠️ Use: !advertir @user <motivo>`); }

  const alvo = mentions[0];
  const jid = msg.key.remoteJid;

  const participante = groupMetadata.participants.find(p => p.id === alvo);
  if (participante?.admin) { await reagir(ctx, '🛡️'); return reply('❌ Não posso advertir um admin.'); }
  if (isOwner(alvo))       { await reagir(ctx, '👑'); return reply('❌ Não posso advertir o dono do bot.'); }

  const motivo = q.replace(/@\d+/g, '').trim() || 'Sem motivo informado';

  const total = adicionarWarn(jid, alvo, motivo, pushName);
  const MAX_WARNS = 3;
  const restantes = MAX_WARNS - total;

  if (total >= MAX_WARNS) {
    try {
      await client.groupParticipantsUpdate(jid, [alvo], 'remove');
      limparWarns(jid, alvo);
      await reagir(ctx, '🔨');
      return reply(
        `🚫 *BANIDO AUTOMATICAMENTE*\n\n` +
        `👤 @${alvo.split('@')[0]}\n` +
        `⚠️ Motivo: atingiu *${MAX_WARNS} advertências*\n\n` +
        `📋 Última advertência: _${motivo}_`,
        { mentions: [alvo] }
      );
    } catch (e) {
      await reagir(ctx, '❌');
      return reply('❌ Erro ao banir. Verifique se sou admin.');
    }
  }

  await reagir(ctx, '⚠️');
  return reply(
    `⚠️ *ADVERTÊNCIA APLICADA*\n\n` +
    `👤 Usuário: @${alvo.split('@')[0]}\n` +
    `📋 Motivo: _${motivo}_\n` +
    `📊 Advertências: *${total}/${MAX_WARNS}*\n` +
    `⏳ Faltam: *${restantes}* para ban\n\n` +
    `⚠️ Ao atingir 3, será banido automaticamente!`,
    { mentions: [alvo] }
  );
}

export async function executeRemoverWarn(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentions.length === 0) { await reagir(ctx, '❓'); return reply(`❌ Use: !rmwarn @user`); }

  const alvo = mentions[0];
  const jid = msg.key.remoteJid;

  const total = removerWarn(jid, alvo);

  if (total === 0) {
    await reagir(ctx, '🧹');
    return reply(`🗑️ *TODAS AS ADVERTÊNCIAS REMOVIDAS*\n\n👤 @${alvo.split('@')[0]}`, { mentions: [alvo] });
  }

  await reagir(ctx, '➖');
  return reply(
    `✅ *ADVERTÊNCIA REMOVIDA*\n\n` +
    `👤 @${alvo.split('@')[0]}\n` +
    `📊 Restantes: *${total}/3*`,
    { mentions: [alvo] }
  );
}

export async function executeLimparWarns(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentions.length === 0) { await reagir(ctx, '❓'); return reply(`❌ Use: !limparwarns @user`); }

  const alvo = mentions[0];
  const limpou = limparWarns(msg.key.remoteJid, alvo);

  if (!limpou) {
    await reagir(ctx, 'ℹ️');
    return reply(`ℹ️ @${alvo.split('@')[0]} não tem advertências.`, { mentions: [alvo] });
  }

  await reagir(ctx, '🧹');
  return reply(
    `🧹 *ADVERTÊNCIAS LIMPAS*\n\n👤 @${alvo.split('@')[0]}`,
    { mentions: [alvo] }
  );
}

export async function executeVerWarns(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup) { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }

  const mentions = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  const alvo = mentions[0] || ctx.sender;

  const warns = getWarns(msg.key.remoteJid, alvo);

  if (warns.length === 0) {
    await reagir(ctx, '✅');
    return reply(`✅ @${alvo.split('@')[0]} não tem advertências.`, { mentions: [alvo] });
  }

  let texto = `⚠️ *ADVERTÊNCIAS DE @${alvo.split('@')[0]}*\n\n`;
  warns.forEach((w, i) => {
    texto += `*${i + 1}.* ${w.motivo}\n`;
    texto += `   👤 Por: ${w.por}\n`;
    texto += `   📅 ${new Date(w.em).toLocaleString('pt-BR')}\n\n`;
  });

  texto += `📊 Total: *${warns.length}/3*\n`;
  if (warns.length >= 3) texto += `🚫 *SERIA BANIDO!*`;

  await reagir(ctx, '📋');
  return reply(texto, { mentions: [alvo] });
}

export async function executeListarWarns(ctx) {
  const { reply, msg, isGroup } = ctx;
  if (!isGroup)         { await reagir(ctx, '❌'); return reply('❌ Só em grupos.'); }
  if (!temPermissao(ctx)){ await reagir(ctx, '🚫'); return reply('❌ Apenas administradores.'); }

  const lista = listarWarns(msg.key.remoteJid);

  if (lista.length === 0) {
    await reagir(ctx, '✨');
    return reply('✅ Nenhum membro tem advertências neste grupo!');
  }

  lista.sort((a, b) => b.quantidade - a.quantidade);

  let texto = `📋 *MEMBROS ADVERTIDOS*\n\n`;
  lista.forEach((l, i) => {
    texto += `${i + 1}. @${l.jid.split('@')[0]} — *${l.quantidade}/3* ⚠️\n`;
  });

  const mentions = lista.map(l => l.jid);
  await reagir(ctx, '📊');
  return reply(texto, { mentions });
                                                               }

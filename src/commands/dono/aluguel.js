import { PREFIX } from '../../config.js';
import { isOwner } from '../../functions/permissions.js';
import {
  lerAlugueis,
  salvarAlugueis,
  converterTempo,
  tempoRestante,
  getAluguelGlobal,
  setAluguelGlobal,
  estadoAluguel,
  formatarData,
  avisosIniciais
} from '../../functions/aluguel.js';

const AJUDA_TEMPO =
  `⏱️ *Formatos de tempo:*\n` +
  `• 30min → 30 minutos\n` +
  `• 1h → 1 hora\n` +
  `• 10d → 10 dias\n` +
  `• 2s → 2 semanas\n` +
  `• 1m → 1 mês (30 dias)\n` +
  `• 1a → 1 ano`;

// Garante que quem chamou é o dono (e, se pedido, que está num grupo).
// Responde sozinho em caso de erro e devolve false.
async function validar(ctx, { grupo = true, acao = 'usar este comando' } = {}) {
  const { reply, sender, isGroup } = ctx;

  // await: funciona tanto se isOwner for síncrona quanto assíncrona
  if (!(await isOwner(sender))) {
    await reply(`❌ Apenas o dono do bot pode ${acao}.`);
    return false;
  }
  if (grupo && !isGroup) {
    await reply('❌ Este comando só funciona em grupos.');
    return false;
  }
  return true;
}

// =========================================
// COMANDO: !aluguelglobal on/off
// =========================================
export async function executeAluguelGlobal(ctx) {
  if (!(await validar(ctx, { grupo: false, acao: 'usar este comando' }))) return;

  const { reply } = ctx;
  const arg = (ctx.q || '').trim().toLowerCase();

  if (['on', 'ligar', 'ativar', '1'].includes(arg)) {
    if (!setAluguelGlobal(true)) return reply('❌ Não consegui salvar a configuração. Veja o console.');
    return reply(
      '🔒 *MODO ALUGUEL ATIVADO*\n\n' +
      'O bot só vai responder grupos que tenham aluguel ativo.\n\n' +
      '💡 O dono do bot sempre poderá usar comandos.'
    );
  }

  if (['off', 'desligar', 'desativar', '0'].includes(arg)) {
    if (!setAluguelGlobal(false)) return reply('❌ Não consegui salvar a configuração. Veja o console.');
    return reply('🔓 *MODO ALUGUEL DESATIVADO*\n\nO bot voltou a responder todos os grupos.');
  }

  return reply(
    `⚙️ *MODO ALUGUEL GLOBAL*\n\n` +
    `Status atual: ${getAluguelGlobal() ? '🔒 ATIVADO' : '🔓 DESATIVADO'}\n\n` +
    `Use:\n` +
    `• ${PREFIX}aluguelglobal on — Ativar\n` +
    `• ${PREFIX}aluguelglobal off — Desativar`
  );
}

// =========================================
// COMANDO: !aluguel  (status do aluguel do grupo)
// Qualquer pessoa pode consultar; o número do cliente só o dono vê.
// =========================================
export async function executeAluguel(ctx) {
  const { reply, sender, isGroup, msg } = ctx;

  if (!isGroup) return reply('❌ Este comando só funciona em grupos.');

  const groupJid = msg.key.remoteJid;
  const { estado, aluguel } = estadoAluguel(groupJid);
  const dono = await isOwner(sender);

  if (estado === 'sem_registro' || estado === 'pendente') {
    return reply(
      `📋 *ALUGUEL*\n\n` +
      `Status: ⚪ Sem aluguel registrado neste grupo.` +
      (dono ? `\n\nUse *${PREFIX}rg_aluguel <número> <tempo>* para registrar.\n\n${AJUDA_TEMPO}` : '')
    );
  }

  const linhas = [
    `📋 *ALUGUEL*\n`,
    `Status: ${estado === 'ativo' ? '🟢 ATIVO' : '🔴 EXPIRADO'}`,
    dono && aluguel.cliente ? `📞 Cliente: ${aluguel.cliente}` : null,
    `📅 ${estado === 'ativo' ? 'Expira em' : 'Expirou em'}: ${formatarData(aluguel.expiraEm)}`,
    estado === 'ativo' ? `⏳ Tempo restante: ${tempoRestante(groupJid)}` : null
  ].filter(Boolean);

  return reply(linhas.join('\n'));
}

// =========================================
// COMANDO: !rg_aluguel <número> <tempo>
// EX: !rg_aluguel 5511999999999 10d
// O número é opcional: !rg_aluguel 10d também funciona.
// =========================================
export async function executeRgAluguel(ctx) {
  if (!(await validar(ctx, { acao: 'registrar aluguéis' }))) return;

  const { reply, msg } = ctx;
  const partes = (ctx.q || '').trim().split(/\s+/).filter(Boolean);

  if (partes.length === 0) {
    return reply(
      `📋 *COMO REGISTRAR ALUGUEL*\n\n` +
      `Use: ${PREFIX}rg_aluguel <número> <tempo>\n` +
      `ou: ${PREFIX}rg_aluguel <tempo>\n\n` +
      `${AJUDA_TEMPO}\n\n` +
      `Exemplo: ${PREFIX}rg_aluguel 5511999999999 10d`
    );
  }

  const tempoStr = partes.length === 1 ? partes[0] : partes[1];
  const numeroBruto = partes.length === 1 ? null : partes[0];
  const numero = numeroBruto ? numeroBruto.replace(/\D/g, '') : null;

  if (numeroBruto && numero.length < 10) {
    return reply('❌ Número inválido. Use DDI + DDD + número (ex: 5511999999999).');
  }

  const ms = converterTempo(tempoStr);
  if (!ms) {
    return reply(`❌ Formato de tempo inválido.\n\n${AJUDA_TEMPO}\n\nExemplo: 10d`);
  }

  const groupJid = msg.key.remoteJid;
  const alugueis = lerAlugueis();
  const agora = Date.now();
  const expiraEm = agora + ms;

  alugueis[groupJid] = {
    ativo: true,
    expiraEm,
    registrado: true,
    registradoEm: agora,
    cliente: numero || alugueis[groupJid]?.cliente || null,
    tempoOriginal: tempoStr.toLowerCase(),
    ...avisosIniciais(expiraEm)
  };

  if (!salvarAlugueis(alugueis)) {
    return reply('❌ Não consegui salvar o aluguel. Veja o console do bot.');
  }

  console.log(`[ALUGUEL] Registrado no grupo ${groupJid} (${tempoStr}).`);

  return reply(
    `✅ *ALUGUEL REGISTRADO COM SUCESSO*\n\n` +
    (alugueis[groupJid].cliente ? `📞 Cliente: ${alugueis[groupJid].cliente}\n` : '') +
    `⏱️ Duração: ${tempoStr}\n` +
    `📅 Expira em: ${formatarData(expiraEm)}\n` +
    `⏳ Tempo restante: ${tempoRestante(groupJid)}`
  );
}

// =========================================
// COMANDO: !rm_aluguel
// =========================================
export async function executeRmAluguel(ctx) {
  if (!(await validar(ctx, { acao: 'remover aluguéis' }))) return;

  const { reply, msg } = ctx;
  const groupJid = msg.key.remoteJid;
  const alugueis = lerAlugueis();

  if (!alugueis[groupJid]) {
    return reply('❌ Este grupo não tem aluguel registrado.');
  }

  delete alugueis[groupJid];
  if (!salvarAlugueis(alugueis)) {
    return reply('❌ Não consegui salvar a remoção. Veja o console do bot.');
  }

  console.log(`[ALUGUEL] Removido do grupo ${groupJid}.`);

  return reply(
    '🗑️ *ALUGUEL REMOVIDO*' +
    (getAluguelGlobal() ? '\n\nO bot parou de responder neste grupo.' : '')
  );
}

// =========================================
// COMANDO: !rn_aluguel <tempo>
// EX: !rn_aluguel 10d
// Soma o tempo ao que ainda resta (ou a partir de agora, se já expirou).
// =========================================
export async function executeRnAluguel(ctx) {
  if (!(await validar(ctx, { acao: 'renovar aluguéis' }))) return;

  const { reply, msg } = ctx;
  const tempoStr = (ctx.q || '').trim();

  if (!tempoStr) {
    return reply(
      `📋 *COMO RENOVAR ALUGUEL*\n\n` +
      `Use: ${PREFIX}rn_aluguel <tempo>\n\n` +
      `${AJUDA_TEMPO}\n\n` +
      `Exemplo: ${PREFIX}rn_aluguel 10d`
    );
  }

  const ms = converterTempo(tempoStr);
  if (!ms) {
    return reply(`❌ Formato inválido.\n\n${AJUDA_TEMPO}\n\nExemplo: 10d`);
  }

  const groupJid = msg.key.remoteJid;
  const alugueis = lerAlugueis();

  if (!alugueis[groupJid]) {
    return reply(`❌ Este grupo não tem aluguel registrado. Use *${PREFIX}rg_aluguel* primeiro.`);
  }

  const agora = Date.now();
  const atual = alugueis[groupJid];
  const base = atual.expiraEm > agora ? atual.expiraEm : agora;

  atual.expiraEm = base + ms;
  atual.ativo = true;
  atual.registrado = true;
  atual.registradoEm = atual.registradoEm || agora;
  Object.assign(atual, avisosIniciais(atual.expiraEm)); // libera novos avisos

  if (!salvarAlugueis(alugueis)) {
    return reply('❌ Não consegui salvar a renovação. Veja o console do bot.');
  }

  console.log(`[ALUGUEL] Renovado no grupo ${groupJid} (+${tempoStr}).`);

  return reply(
    `✅ *ALUGUEL RENOVADO*\n\n` +
    `➕ Adicionado: ${tempoStr}\n` +
    `📅 Nova expiração: ${formatarData(atual.expiraEm)}\n` +
    `⏳ Tempo restante: ${tempoRestante(groupJid)}`
  );
}

// =========================================
// COMANDO: !lista_aluguel  (novo — só dono, funciona em qualquer chat)
// =========================================
export async function executeListaAluguel(ctx) {
  if (!(await validar(ctx, { grupo: false, acao: 'listar aluguéis' }))) return;

  const { reply } = ctx;
  const alugueis = lerAlugueis();
  const agora = Date.now();

  const itens = Object.entries(alugueis)
    .filter(([, a]) => a.registrado && a.expiraEm)
    .sort(([, a], [, b]) => a.expiraEm - b.expiraEm);

  if (!itens.length) return reply('📭 Nenhum aluguel registrado.');

  const ativos = itens.filter(([, a]) => a.ativo && a.expiraEm > agora).length;
  const linhas = itens.slice(0, 30).map(([jid, a], i) => {
    const ok = a.ativo && a.expiraEm > agora;
    return (
      `${i + 1}. ${ok ? '🟢' : '🔴'} ${jid.split('@')[0]}\n` +
      `   ${a.cliente ? `📞 ${a.cliente} • ` : ''}${ok ? `⏳ ${tempoRestante(jid)}` : 'Expirado'}`
    );
  });

  return reply(
    `📋 *ALUGUÉIS* (${ativos} ativos / ${itens.length} total)\n` +
    `Modo global: ${getAluguelGlobal() ? '🔒 ligado' : '🔓 desligado'}\n\n` +
    linhas.join('\n') +
    (itens.length > 30 ? `\n\n… e mais ${itens.length - 30}.` : '')
  );
}

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// =========================================
// CAMINHOS
// Ancorados na pasta do projeto (e não no diretório onde o node foi
// iniciado), então funcionam de qualquer lugar. Continuam apontando para
// <projeto>/src/database, o mesmo local de antes.
// =========================================
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_DIR = path.resolve(__dirname, '..', 'src', 'database');
const ALUGUEL_PATH = path.join(DB_DIR, 'alugueis.json');
const CONFIG_GLOBAL_PATH = path.join(DB_DIR, 'config_global.json');

const MIN = 60 * 1000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;
const TZ = 'America/Sao_Paulo';

// =========================================
// LEITURA / ESCRITA SEGURA DE JSON
// =========================================
function garantirDir() {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

function escreverJSON(caminho, dados) {
  garantirDir();
  // grava num arquivo temporário e renomeia: se o bot cair no meio da
  // gravação, o arquivo original não fica corrompido
  const tmp = `${caminho}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2));
  fs.renameSync(tmp, caminho);
}

function lerJSON(caminho, padrao) {
  garantirDir();
  if (!fs.existsSync(caminho)) {
    escreverJSON(caminho, padrao);
    return { ...padrao };
  }

  const bruto = fs.readFileSync(caminho, 'utf-8');
  if (!bruto.trim()) return { ...padrao };

  try {
    const dados = JSON.parse(bruto);
    if (dados && typeof dados === 'object' && !Array.isArray(dados)) return dados;
    throw new Error('conteúdo não é um objeto');
  } catch (error) {
    // Antes: devolvia {} e o próximo "salvar" apagava tudo.
    // Agora: guarda uma cópia do arquivo quebrado antes de seguir.
    const backup = `${caminho}.corrompido-${Date.now()}`;
    try { fs.copyFileSync(caminho, backup); } catch {}
    console.error(`[ALUGUEL] Arquivo inválido (${error.message}). Cópia salva em ${backup}`);
    return { ...padrao };
  }
}

// =========================================
// ALUGUÉIS (com cache que se atualiza se o arquivo mudar)
// =========================================
let cache = null;
let cacheMtime = 0;

function mtimeAtual() {
  try { return fs.statSync(ALUGUEL_PATH).mtimeMs; } catch { return 0; }
}

export function lerAlugueis() {
  const mtime = mtimeAtual();
  if (!cache || mtime === 0 || mtime !== cacheMtime) {
    cache = lerJSON(ALUGUEL_PATH, {});
    cacheMtime = mtimeAtual();
  }
  // devolve uma cópia: quem alterar sem salvar não suja o cache
  return structuredClone(cache);
}

export function salvarAlugueis(dados) {
  try {
    escreverJSON(ALUGUEL_PATH, dados);
    cache = structuredClone(dados);
    cacheMtime = mtimeAtual();
    return true;
  } catch (error) {
    console.error('[ALUGUEL] Erro ao salvar:', error.message);
    return false;
  }
}

// =========================================
// CONVERTE O TEMPO EM MILISSEGUNDOS
// 30min | 10h | 10d | 2s (semanas) | 1m (mês = 30d) | 1a (ano)
// =========================================
const UNIDADES = {
  min: MIN,
  h: HORA,
  d: DIA,
  s: 7 * DIA,
  m: 30 * DIA,
  a: 365 * DIA
};
const LIMITE_MAX = 10 * 365 * DIA; // 10 anos, evita datas absurdas

export function converterTempo(str) {
  if (!str) return null;

  const match = String(str).toLowerCase().trim().match(/^(\d+)\s*(min|h|d|s|m|a)$/);
  if (!match) return null;

  const valor = parseInt(match[1], 10);
  if (!valor) return null; // 0 não vale

  const ms = valor * UNIDADES[match[2]];
  if (!Number.isSafeInteger(ms) || ms > LIMITE_MAX) return null;

  return ms;
}

// =========================================
// FORMATAÇÃO
// =========================================
export function formatarDuracao(ms) {
  if (ms <= 0) return 'Expirado';
  ms = Math.ceil(ms / MIN) * MIN; // arredonda p/ cima: 1h recém-registrada não vira "59min"

  const dias = Math.floor(ms / DIA);
  const horas = Math.floor((ms % DIA) / HORA);
  const minutos = Math.floor((ms % HORA) / MIN);

  if (dias > 0) return `${dias}d ${horas}h`;
  if (horas > 0) return `${horas}h ${minutos}min`;
  return `${Math.max(minutos, 1)}min`;
}

export function formatarData(ms) {
  return new Date(ms).toLocaleString('pt-BR', { timeZone: TZ });
}

// =========================================
// CONSULTAS
// =========================================
export function temAluguelAtivo(groupJid) {
  const alugueis = lerAlugueis();
  const aluguel = alugueis[groupJid];

  if (!aluguel || !aluguel.ativo) return false;

  if (Date.now() >= aluguel.expiraEm) {
    aluguel.ativo = false;
    salvarAlugueis(alugueis);
    return false;
  }

  return true;
}

export function tempoRestante(groupJid) {
  const aluguel = lerAlugueis()[groupJid];
  if (!aluguel) return null;
  return formatarDuracao(aluguel.expiraEm - Date.now());
}

// "Estado" pronto para exibir: 'sem_registro' | 'pendente' | 'ativo' | 'expirado'
export function estadoAluguel(groupJid) {
  const aluguel = lerAlugueis()[groupJid];
  if (!aluguel) return { estado: 'sem_registro', aluguel: null };
  if (!aluguel.registrado || !aluguel.expiraEm) return { estado: 'pendente', aluguel };
  if (aluguel.ativo && Date.now() < aluguel.expiraEm) return { estado: 'ativo', aluguel };
  return { estado: 'expirado', aluguel };
}

// Avisos pendentes: se faltar menos de 24h na hora de registrar/renovar,
// não faz sentido avisar "falta 1 dia"
export function avisosIniciais(expiraEm) {
  return {
    aviso24h: expiraEm - Date.now() <= DIA,
    avisoExpirou: false
  };
}

// =========================================
// CONFIG GLOBAL (modo aluguel global)
// =========================================
export function getAluguelGlobal() {
  try {
    return lerJSON(CONFIG_GLOBAL_PATH, { aluguelGlobal: false }).aluguelGlobal === true;
  } catch {
    return false;
  }
}

export function setAluguelGlobal(valor) {
  try {
    // lê e mescla: antes sobrescrevia o arquivo inteiro e apagava
    // qualquer outra configuração guardada ali
    const config = lerJSON(CONFIG_GLOBAL_PATH, { aluguelGlobal: false });
    config.aluguelGlobal = valor === true;
    escreverJSON(CONFIG_GLOBAL_PATH, config);
    return true;
  } catch (error) {
    console.error('[ALUGUEL] Erro ao salvar global:', error.message);
    return false;
  }
}

// =========================================
// PORTÃO PARA O index.js
// true  = o bot pode responder neste grupo
// false = modo global ligado e o grupo não tem aluguel ativo
// (a checagem de dono fica por conta de quem chama)
// =========================================
export function aluguelPermite(groupJid) {
  if (!getAluguelGlobal()) return true;
  return temAluguelAtivo(groupJid);
}

// =========================================
// AVISOS AUTOMÁTICOS (opcional)
// Chame iniciarVerificacaoAluguel(client) quando o bot conectar.
// Avisa o grupo 24h antes de vencer e quando vencer (uma vez cada).
// =========================================
let timerAvisos = null;

export function iniciarVerificacaoAluguel(client, intervaloMs = 5 * MIN) {
  if (timerAvisos) clearInterval(timerAvisos); // evita duplicar após reconexão

  const verificar = async () => {
    try {
      const alugueis = lerAlugueis();
      const agora = Date.now();
      const envios = [];

      for (const [jid, a] of Object.entries(alugueis)) {
        if (!jid.endsWith('@g.us') || !a.registrado || !a.expiraEm) continue;
        const restante = a.expiraEm - agora;

        if (restante <= 0 && !a.avisoExpirou) {
          a.ativo = false;
          a.avisoExpirou = true;
          envios.push([jid,
            '⏰ *ALUGUEL EXPIRADO*\n\nO aluguel deste grupo chegou ao fim.' +
            (getAluguelGlobal() ? ' O bot não responderá mais aqui até a renovação.' : '') +
            '\nFale com o dono para renovar.'
          ]);
        } else if (restante > 0 && restante <= DIA && !a.aviso24h) {
          a.aviso24h = true;
          envios.push([jid,
            `⚠️ *ALUGUEL VENCENDO*\n\nFaltam cerca de ${formatarDuracao(restante)} para o aluguel deste grupo acabar.\nFale com o dono para renovar.`
          ]);
        }
      }

      if (!envios.length) return;
      salvarAlugueis(alugueis); // marca como avisado ANTES de enviar (não repete se falhar)

      for (const [jid, text] of envios) {
        try { await client.sendMessage(jid, { text }); }
        catch (e) { console.error(`[ALUGUEL] Falha ao avisar ${jid}: ${e.message}`); }
      }
    } catch (e) {
      console.error('[ALUGUEL] Erro na verificação:', e.message);
    }
  };

  timerAvisos = setInterval(verificar, intervaloMs);
  timerAvisos.unref?.();
  verificar();
}

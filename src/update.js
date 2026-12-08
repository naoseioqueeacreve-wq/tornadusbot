import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const execAsync = promisify(exec);

const NOVIDADES_FILE = './data/novidades.json';
const MAX_DIFF_CHARS = 12000;

function copiar(src, dest) {
  if (fs.existsSync(src)) {
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
    fs.cpSync(src, dest, { recursive: true });
  }
}

function deletar(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

// ---------------------------------------------------------------
// 🧠 Resumo com IA usando a API do FreeLLM (a mesma do config.js)
// Lê FREELLM_API_KEY e FREELLM_BASE_URL (e FREELLM_MODEL, se existir).
// Se não achar a chave ou der erro, retorna null e usa o resumo simples.
// ---------------------------------------------------------------
async function carregarConfigIA() {
  for (const p of ['./config.js', './src/config.js']) {
    try {
      const abs = path.resolve(p);
      if (!fs.existsSync(abs)) continue;
      const cfg = await import(pathToFileURL(abs).href);
      if (cfg.FREELLM_API_KEY) return cfg;
    } catch {}
  }
  return null;
}

async function resumirComIA(diff, commits) {
  if (!diff.trim()) return null;

  const cfg = await carregarConfigIA();
  if (!cfg) return null;

  const baseUrl = (cfg.FREELLM_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, '');
  const model = cfg.FREELLM_MODEL || process.env.FREELLM_MODEL || 'llama-3.3-70b-versatile';

  const prompt =
    `Abaixo está o DIFF (código antigo vs novo) da última atualização do bot de WhatsApp e as mensagens de commit.\n\n` +
    `Explique em português, para usuários comuns (não programadores), o que há de NOVO ou foi MELHORADO. Regras:\n` +
    `- Use uma lista curta, uma linha por novidade, cada uma começando com um emoji.\n` +
    `- Foque no que o usuário percebe (comandos, sistemas, funções). Ex: "🛡️ Ban automático para quem falar palavrão".\n` +
    `- Ignore refatorações internas, formatação, comentários e mudanças sem efeito visível.\n` +
    `- Não invente nada que não esteja no diff. Máximo de 10 itens.\n` +
    `- Responda só com a lista, sem introdução.\n\n` +
    `COMMITS:\n${commits || '(sem commits)'}\n\nDIFF:\n${diff.slice(0, MAX_DIFF_CHARS)}`;

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.FREELLM_API_KEY}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: 'Você resume atualizações de um bot de WhatsApp para os usuários.' },
          { role: 'user', content: prompt }
        ]
      })
    });
    const json = await res.json();
    return json?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

// Resumo simples (sem IA): arquivos novos/alterados/removidos + commits
function resumoSimples(nameStatus, commits) {
  const rotulo = { A: '🆕 Novo', M: '✏️ Alterado', D: '🗑️ Removido', R: '🔀 Renomeado' };
  const linhas = nameStatus
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [status, ...resto] = l.split('\t');
      return `${rotulo[status[0]] || '•'}: ${resto.join(' → ')}`;
    });

  let texto = '';
  if (commits) texto += `📝 *Commits:*\n${commits}\n\n`;
  if (linhas.length) texto += `📂 *Arquivos:*\n${linhas.join('\n')}`;
  return texto.trim() || 'Nenhuma alteração recente encontrada.';
}

function salvarNovidades(resumo) {
  try {
    fs.mkdirSync(path.dirname(NOVIDADES_FILE), { recursive: true });
    fs.writeFileSync(
      NOVIDADES_FILE,
      JSON.stringify({ data: new Date().toISOString(), resumo }, null, 2)
    );
  } catch {}
}

// ---------------------------------------------------------------
// 📢 Use isso no comando "o que há de novo"
// ---------------------------------------------------------------
export function obterNovidades() {
  try {
    const { data, resumo } = JSON.parse(fs.readFileSync(NOVIDADES_FILE, 'utf8'));
    const quando = new Date(data).toLocaleString('pt-BR');
    return `✨ *O QUE HÁ DE NOVO*\n\n📌 *Última atualização* (${quando}):\n\n${resumo}`;
  } catch {
    return '✨ *O QUE HÁ DE NOVO*\n\nAinda não há novidades registradas.';
  }
}

export async function atualizarBot() {
  const log = (msg) => console.log(`[UPDATE] ${msg}`);

  const usuario = 'naoseioqueeacreve-wq';
  const token = process.env.GITHUB_TOKEN || 'COLE_SEU_TOKEN_AQUI';
  const repoUrl = `https://${usuario}:${token}@github.com/naoseioqueeacreve-wq/tornadusbot.git`;
  const branch = 'main';

  const arquivosProtegidos = [
    'config.js', 'src/config.js', 'src/database', 'database', 'data', 'session'
  ];

  const tempBackup = './temp_backup_update';

  try {
    log('Fazendo backup das configurações...');
    deletar(tempBackup);
    for (const arq of arquivosProtegidos) {
      if (fs.existsSync(arq)) copiar(arq, path.join(tempBackup, arq));
    }

    // 📌 Guarda a versão ANTIGA antes de atualizar
    let oldHead = null;
    if (fs.existsSync('./.git')) {
      try {
        oldHead = (await execAsync('git rev-parse HEAD')).stdout.trim();
      } catch {}
    }

    log('Baixando arquivos do GitHub...');
    if (fs.existsSync('./.git')) {
      try {
        await execAsync(`GIT_TERMINAL_PROMPT=0 git fetch ${repoUrl} ${branch}`);
      } catch (e) {
        log('⚠️ Repositório local corrompido. Recriando do zero...');
        await execAsync('rm -rf .git');
        await execAsync('git init');
        await execAsync(`GIT_TERMINAL_PROMPT=0 git fetch ${repoUrl} ${branch}`);
      }
    } else {
      await execAsync('git init');
      await execAsync(`GIT_TERMINAL_PROMPT=0 git fetch ${repoUrl} ${branch}`);
    }

    // 🔍 Compara código ANTIGO x NOVO (antes de aplicar o reset)
    log('Comparando versão antiga com a nova...');
    let resumo = null;
    try {
      const novoHead = (await execAsync('git rev-parse FETCH_HEAD')).stdout.trim();

      if (oldHead && oldHead !== novoHead) {
        const opts = { maxBuffer: 20 * 1024 * 1024 };
        const excluir = `-- . ':(exclude)package-lock.json' ':(exclude)*.lock'`;

        const { stdout: diff } = await execAsync(
          `git diff ${oldHead} FETCH_HEAD --unified=2 ${excluir}`, opts
        );
        const { stdout: nameStatus } = await execAsync(
          `git diff ${oldHead} FETCH_HEAD --name-status ${excluir}`, opts
        );
        let commits = '';
        try {
          commits = (await execAsync(
            `git log ${oldHead}..FETCH_HEAD --pretty=format:"- %s"`, opts
          )).stdout.trim();
        } catch {}

        resumo = (await resumirComIA(diff, commits)) || resumoSimples(nameStatus, commits);
      } else if (oldHead === novoHead) {
        log('Nenhuma mudança nova (mesma versão).');
      }
    } catch (e) {
      log('Não foi possível comparar as versões: ' + e.message);
    }

    // Aplica a atualização
    await execAsync('git reset --hard FETCH_HEAD');
    await execAsync('git clean -fd -e temp_backup_update');

    log('Restaurando suas configurações...');
    for (const arq of arquivosProtegidos) {
      const backupPath = path.join(tempBackup, arq);
      if (fs.existsSync(backupPath)) copiar(backupPath, arq);
    }
    deletar(tempBackup);

    // Salva as novidades dentro de /data (pasta protegida)
    if (resumo) salvarNovidades(resumo);

    log('Verificando dependências...');
    await execAsync('npm install');

    log('Atualização concluída!');

    return {
      sucesso: true,
      mensagem: `✅ *BOT ATUALIZADO COM SUCESSO!*\n\n${resumo ? `📝 *O que há de novo:*\n\n${resumo}\n\n` : ''}♻️ Reiniciando para aplicar...`
    };
  } catch (error) {
    // nunca vazar o token na mensagem de erro
    const msg = String(error.message).split(token).join('***');
    log(`Erro na atualização: ${msg}`);
    deletar(tempBackup);
    return { sucesso: false, mensagem: `❌ Erro: ${msg}` };
  }
}

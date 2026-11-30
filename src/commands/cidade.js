import { PREFIX } from '../config.js';
import { getUsuario, salvarUsuario } from '../functions/rpg.js';
import { enviarBotoes, botaoLista, botaoResposta } from '../functions/botoes.js';
import { 
  getCidade, 
  salvarCidade, 
  criarNovaCidade, 
  getTodasCidades 
} from '../functions/cidadeDB.js'; 

// =========================================
// CONFIGURAÇÕES DOS EDIFÍCIOS E TEMPOS
// =========================================
const EDIFICIOS = {
  casa_simples: { 
    nome: 'Casa Simples', 
    emoji: '🏠', 
    preco: 50000, 
    tempoMs: 1 * 60 * 60 * 1000, // 1 Hora
    bonus: '+10 População' 
  },
  casa_luxo: { 
    nome: 'Casa de Luxo', 
    emoji: '🏡', 
    preco: 150000, 
    tempoMs: 6 * 60 * 60 * 1000, // 6 Horas
    bonus: '+500 Impostos' 
  },
  apartamento: { 
    nome: 'Apartamento', 
    emoji: '🏢', 
    preco: 500000, 
    tempoMs: 12 * 60 * 60 * 1000, // 12 Horas
    bonus: '+50 População' 
  },
  condominio: { 
    nome: 'Condomínio de Luxo', 
    emoji: '🏘️', 
    preco: 1500000, 
    tempoMs: 1 * 24 * 60 * 60 * 1000, // 1 Dia
    bonus: '+200 População, +2.000 Impostos' 
  },
  predio_comercial: { 
    nome: 'Prédio Comercial', 
    emoji: '🏬', 
    preco: 3000000, 
    tempoMs: 2 * 24 * 60 * 60 * 1000, // 2 Dias
    bonus: '+5% em impostos' 
  },
  banco_central: { 
    nome: 'Banco Central', 
    emoji: '🏦', 
    preco: 10000000, 
    tempoMs: 3 * 24 * 60 * 60 * 1000, // 3 Dias
    bonus: '+10% em impostos' 
  },
  prefeitura: { 
    nome: 'Prefeitura', 
    emoji: '🏛️', 
    preco: 250000, 
    tempoMs: 4 * 60 * 60 * 1000, // 4 Horas
    bonus: '+ 5.000 coins no limite de impostos' 
  },
  mercado: { 
    nome: 'Mercado Central', 
    emoji: '🏪', 
    preco: 100000, 
    tempoMs: 2 * 60 * 60 * 1000, // 2 Horas
    bonus: '+ 10% de bônus na coleta de impostos' 
  },
  quartel: { 
    nome: 'Quartel General', 
    emoji: '🛡️', 
    preco: 400000, 
    tempoMs: 8 * 60 * 60 * 1000, // 8 Horas
    bonus: '+ 20% de defesa contra outros jogadores' 
  },
  estadio: { 
    nome: 'Estádio', 
    emoji: '🏟️', 
    preco: 600000, 
    tempoMs: 12 * 60 * 60 * 1000, // 12 Horas
    bonus: '+ 15% de coins em trabalhos e apostas' 
  }
};

// =========================================
// FUNÇÕES AUXILIARES
// =========================================
// Formata o tempo (ms) para exibir bonito (ex: "1d 2h 30m")
function formatarTempo(ms) {
  if (ms <= 0) return 'Pronto!';
  const seg = Math.floor(ms / 1000);
  const min = Math.floor(seg / 60);
  const hrs = Math.floor(min / 60);
  const dias = Math.floor(hrs / 24);
  
  let txt = '';
  if (dias > 0) txt += `${dias}d `;
  if (hrs % 24 > 0) txt += `${hrs % 24}h `;
  if (min % 60 > 0) txt += `${min % 60}m`;
  return txt.trim() || 'Menos de 1m';
}

// Verifica se as construções que estavam em andamento já terminaram
function atualizarConstrucoes(sender) {
  const cidade = getCidade(sender);
  if (!cidade || !cidade.construindo) return cidade;

  let mudou = false;
  const agora = Date.now();

  for (const [id, info] of Object.entries(cidade.construindo)) {
    if (agora >= info.terminaEm) {
      // A construção terminou!
      if (!cidade.edificios) cidade.edificios = {};
      cidade.edificios[id] = true;
      delete cidade.construindo[id];
      mudou = true;
    }
  }

  if (mudou) salvarCidade(sender, cidade);
  return cidade;
}

// =========================================
// COMANDO: !cidade (VER STATUS)
// =========================================
export async function executeCidade(ctx) {
  const { reply, sender, client, msg, jid } = ctx;
  let cidade = atualizarConstrucoes(sender);

  if (!cidade) {
    return reply(`❌ Você ainda não tem uma cidade!\n💡 Crie uma usando: ${PREFIX}criarcidade <nome>`);
  }

  const construcoesProntas = Object.keys(cidade.edificios || {}).filter(k => cidade.edificios[k] === true);
  const emConstrucao = Object.entries(cidade.construindo || {});
  
  let texto = `╭━━━〔 🏙️ *SUA CIDADE* 〕━━━╮\n` +
    `┃\n` +
    `┃ 👑 *Nome:* ${cidade.nome}\n` +
    `┃ 📊 *Nível:* ${cidade.nivel || 1}\n` +
    `┃ 👥 *População:* ${cidade.populacao || 0}\n` +
    `┃ 💰 *Tesouro:* ${cidade.banco.toLocaleString('pt-BR')} coins\n` +
    `┃\n`;

  if (emConstrucao.length > 0) {
    texto += `┃ 🚧 *EM CONSTRUÇÃO:*\n`;
    for (const [id, info] of emConstrucao) {
      const tempoRestante = info.terminaEm - Date.now();
      texto += `┃ ⏳ ${EDIFICIOS[id].emoji} ${EDIFICIOS[id].nome} (${formatarTempo(tempoRestante)})\n`;
    }
    texto += `┃\n`;
  }

  texto += `┃ 🏗️ *CONSTRUÇÕES PRONTAS:*\n`;

  if (construcoesProntas.length === 0) {
    texto += `┃ ❌ Nenhuma construção finalizada.\n`;
  } else {
    for (const chave of construcoesProntas) {
      texto += `┃ ${EDIFICIOS[chave].emoji} ${EDIFICIOS[chave].nome}\n`;
    }
  }

  texto += `┃\n` +
    `┃ 💡 Melhorias: ${PREFIX}lojacidade\n` +
    `┃ 💵 Coletar Impostos: ${PREFIX}coletarimpostos\n` +
    `┃\n` +
    `╰━━━━━━━━━━━━━━━━━━━━╯`;

  const botoes = [
    botaoResposta('🏪 Loja da Cidade', `${PREFIX}lojacidade`),
    botaoResposta('💵 Coletar Impostos', `${PREFIX}coletarimpostos`)
  ];

  try {
    await enviarBotoes(client, jid, {
      corpo: texto,
      rodape: '© Pikachu Bot',
      mencoes: [sender],
      botoes
    }, msg);
  } catch {
    return reply(texto);
  }
}

// =========================================
// COMANDO: !lojacidade (LOJA COM BOTÕES)
// =========================================
export async function executeLojaCidade(ctx) {
  const { reply, sender, client, msg, jid } = ctx;
  const cidade = atualizarConstrucoes(sender);

  if (!cidade) {
    return reply(`❌ Você precisa criar uma cidade primeiro! Use: ${PREFIX}criarcidade`);
  }

  let texto = `🏪 *LOJA DA CIDADE*\n\n` +
    `💰 *Tesouro da Cidade:* ${(cidade.banco || 0).toLocaleString('pt-BR')} coins\n\n` +
    `Adquira melhorias e construções para sua cidade:\n`;

  // Cria as seções da lista (Dividida por categorias)
  const secoes = [
    {
      titulo: "🏘️ 𝘾𝘼𝙎𝘼𝙎 𝙀 𝙋𝙍𝙀𝘿𝙄𝙊𝙎 ↴",
      linhas: ['casa_simples', 'casa_luxo', 'apartamento', 'condominio'].map(k => criarLinhaLoja(k, cidade))
    },
    {
      titulo: "🏬 𝘾𝙊𝙈𝙀𝙍𝘾𝙄𝘼𝙄𝙎 ↴",
      linhas: ['mercado', 'predio_comercial', 'banco_central'].map(k => criarLinhaLoja(k, cidade))
    },
    {
      titulo: "🏛️ 𝙂𝙊𝙑𝙀𝙍𝙉𝙊 𝙀 𝙇𝘼𝙕𝙀𝙍 ↴",
      linhas: ['prefeitura', 'quartel', 'estadio'].map(k => criarLinhaLoja(k, cidade))
    }
  ];

  const botoes = [ botaoLista('『 𝑨𝑩𝑹𝑰𝑹 𝑳𝑶𝑱𝑨 』', secoes) ];

  try {
    await enviarBotoes(client, jid, {
      titulo: '🏙️ Melhorias da Cidade',
      corpo: texto,
      rodape: '© Pikachu Bot',
      mencoes: [sender],
      botoes
    }, msg);
  } catch {
    return reply(texto);
  }
}

function criarLinhaLoja(id, cidade) {
  const v = EDIFICIOS[id];
  const jaTem = cidade.edificios && cidade.edificios[id];
  const construindo = cidade.construindo && cidade.construindo[id];

  if (jaTem) {
    return {
      titulo: `${v.emoji} ${v.nome}`,
      descricao: 'Já construído ✅',
      tag: "Construído",
      id: 'ja_construido'
    };
  }

  if (construindo) {
    return {
      titulo: `${v.emoji} ${v.nome}`,
      descricao: `Em construção... (${formatarTempo(construindo.terminaEm - Date.now())})`,
      tag: "Construindo",
      id: 'em_construcao'
    };
  }

  return {
    titulo: `${v.emoji} ${v.nome}`,
    descricao: `Preço: ${v.preco.toLocaleString('pt-BR')} | Demora: ${formatarTempo(v.tempoMs)}`,
    tag: "Comprar",
    id: `${PREFIX}comprarconstrucao ${id}`
  };
}

// =========================================
// COMANDO: !comprarconstrucao <id>
// =========================================
export async function executeComprarConstrucao(ctx) {
  const { reply, sender, q } = ctx;
  let cidade = atualizarConstrucoes(sender);
  
  if (!cidade) return reply(`❌ Você não tem uma cidade.`);

  const edificioKey = q.trim().toLowerCase();
  const edificio = EDIFICIOS[edificioKey];

  if (!edificio) return reply('❌ Construção inválida.');

  if (cidade.edificios && cidade.edificios[edificioKey]) {
    return reply(`❌ Você já construiu o(a) *${edificio.nome}*!`);
  }

  if (cidade.construindo && cidade.construindo[edificioKey]) {
    return reply(`❌ O(a) *${edificio.nome}* já está em construção!`);
  }

  // Verifica se tem saldo no tesouro da cidade
  if ((cidade.banco || 0) < edificio.preco) {
    return reply(
      `❌ *SALDO INSUFICIENTE*\n\n` +
      `🏗️ Construção: ${edificio.emoji} ${edificio.nome}\n` +
      `💰 Custo: ${edificio.preco.toLocaleString('pt-BR')} coins\n` +
      `🏦 Seu tesouro: ${(cidade.banco || 0).toLocaleString('pt-BR')} coins\n\n` +
      `💡 Deposite moedas na cidade primeiro!`
    );
  }

  // Desconta e inicia a construção
  cidade.banco -= edificio.preco;
  if (!cidade.construindo) cidade.construindo = {};
  
  cidade.construindo[edificioKey] = {
    terminaEm: Date.now() + edificio.tempoMs
  };

  salvarCidade(sender, cidade);

  return reply(
    `🚧 *CONSTRUÇÃO INICIADA!*\n\n` +
    `🏗️ Obra: ${edificio.emoji} *${edificio.nome}*\n` +
    `💰 Custo pago: ${edificio.preco.toLocaleString('pt-BR')} coins\n` +
    `⏳ Tempo de espera: *${formatarTempo(edificio.tempoMs)}*\n\n` +
    `✨ Bônus ao terminar: ${edificio.bonus}\n\n` +
    `💡 Use ${PREFIX}cidade para acompanhar o tempo.`
  );
}

// =========================================
// COMANDO: !criarcidade
// =========================================
export async function executeCriarCidade(ctx) {
  const { reply, sender, q } = ctx;
  const user = getUsuario(sender);

  const jaTem = getCidade(sender);
  if (jaTem) return reply(`❌ Você já tem uma cidade chamada *${jaTem.nome}*!`);

  const nome = q.trim();
  if (!nome) return reply(`❌ Use: ${PREFIX}criarcidade <nome da cidade>`);
  if (nome.length > 20) return reply('❌ O nome deve ter no máximo 20 caracteres.');

  const CUSTO = 100000;
  if (user.coins < CUSTO) {
    return reply(`❌ Criar uma cidade custa ${CUSTO.toLocaleString('pt-BR')} coins.\n💼 Seu saldo: ${user.coins.toLocaleString('pt-BR')}`);
  }

  user.coins -= CUSTO;
  salvarUsuario(sender, user);

  criarNovaCidade(sender, nome);

  return reply(
    `🏙️ *CIDADE FUNDADA!*\n\n` +
    `👑 Nome: *${nome}*\n` +
    `💰 Custo: ${CUSTO.toLocaleString('pt-BR')} coins\n\n` +
    `💡 Use ${PREFIX}cidade para ver os status.\n` +
    `💡 Use ${PREFIX}lojacidade para construir melhorias.`
  );
}

// =========================================
// COMANDO: !coletarimpostos
// =========================================
export async function executeColetarImpostos(ctx) {
  const { reply, sender } = ctx;
  const cidade = atualizarConstrucoes(sender);

  if (!cidade) return reply(`❌ Você não tem uma cidade.`);

  const agora = Date.now();
  const cooldown = 12 * 60 * 60 * 1000; // 12 horas

  if (agora - (cidade.ultimoImposto || 0) < cooldown) {
    const restante = Math.ceil((cooldown - (agora - cidade.ultimoImposto)) / 60000);
    return reply(`⏳ A prefeitura está fechada! Volte em *${restante} minutos* para coletar impostos.`);
  }

  let ganho = 5000 + ((cidade.nivel || 1) * 1000);
  let textoBonus = '';

  if (cidade.edificios) {
    if (cidade.edificios.casa_luxo) { ganho += 500; textoBonus += '🏡 +500 (Casa de Luxo)\n'; }
    if (cidade.edificios.condominio) { ganho += 2000; textoBonus += '🏘️ +2.000 (Condomínio)\n'; }
    if (cidade.edificios.prefeitura) { ganho += 5000; textoBonus += '🏛️ +5.000 (Prefeitura)\n'; }
    if (cidade.edificios.mercado) { ganho = Math.floor(ganho * 1.1); textoBonus += '🏪 +10% (Mercado)\n'; }
    if (cidade.edificios.predio_comercial) { ganho = Math.floor(ganho * 1.05); textoBonus += '🏬 +5% (Prédio Comercial)\n'; }
    if (cidade.edificios.banco_central) { ganho = Math.floor(ganho * 1.1); textoBonus += '🏦 +10% (Banco Central)\n'; }
  }

  cidade.banco = (cidade.banco || 0) + ganho;
  cidade.ultimoImposto = agora;

  salvarCidade(sender, cidade);

  return reply(
    `💵 *IMPOSTOS COLETADOS!*\n\n` +
    `🏙️ Cidade: *${cidade.nome}*\n` +
    `💰 Ganho base: +${(ganho - (cidade.edificios?.prefeitura ? 5000 : 0)).toLocaleString('pt-BR')} coins\n` +
    (textoBonus ? `✨ Bônus:\n${textoBonus}` : '') +
    `\n🏦 Tesouro Atual: *${cidade.banco.toLocaleString('pt-BR')} coins*\n\n` +
    `⏳ Colete novamente em 12 horas.`
  );
}

// =========================================
// RANKING DE CIDADES
// =========================================
export async function executeRankingCidade(ctx) {
  const { reply } = ctx;
  const cidades = getTodasCidades();
  
  if (!cidades || cidades.length === 0) return reply('❌ Nenhuma cidade foi criada ainda!');

  cidades.sort((a, b) => (b.banco || 0) - (a.banco || 0));
  
  let texto = `🏆 *RANKING DE CIDADES (TOP 10)*\n\n`;
  const limite = Math.min(10, cidades.length);
  
  for (let i = 0; i < limite; i++) {
    const c = cidades[i];
    const medalha = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`;
    texto += `${medalha} *${c.nome}* (Dono: @${c.dono.split('@')[0]})\n`;
    texto += `   🏦 Tesouro: ${(c.banco || 0).toLocaleString('pt-BR')} | 🏗️ ${Object.keys(c.edificios || {}).length} Construções\n\n`;
  }

  return reply(texto, { mentions: cidades.map(c => c.dono) });
}

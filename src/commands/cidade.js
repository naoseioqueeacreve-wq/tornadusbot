import { PREFIX } from '../config.js';
import { getUsuario, salvarUsuario } from '../functions/rpg.js';
import { enviarBotoes, botaoLista, botaoResposta } from '../functions/botoes.js';
import { 
  getCidade, 
  salvarCidade, 
  criarCidade, 
  listarCidades,
  ESTRUTURAS,
  calcularPopulacao,
  calcularRenda,
  calcularFelicidade,
  calcularNivelCidade,
  sortearEmpresario
} from '../functions/cidadeDB.js'; 

// =========================================
// CONFIGURAÇÕES DOS EDIFÍCIOS E TEMPOS (NOVO SISTEMA)
// =========================================
const EDIFICIOS = {
  casa_simples: { nome: 'Casa Simples', emoji: '🏠', preco: 115000, tempoMs: 1 * 60 * 60 * 1000, bonus: '+10 População' },
  mercado: { nome: 'Mercado Central', emoji: '🏪', preco: 150000, tempoMs: 2 * 60 * 60 * 1000, bonus: '+ 10% de bônus na coleta de impostos' },
  casa_luxo: { nome: 'Casa de Luxo', emoji: '🏡', preco: 250000, tempoMs: 6 * 60 * 60 * 1000, bonus: '+500 Impostos' },
  prefeitura: { nome: 'Prefeitura', emoji: '🏛️', preco: 500000, tempoMs: 4 * 60 * 60 * 1000, bonus: '+ 5.000 coins no limite de impostos' },
  quartel: { nome: 'Quartel General', emoji: '🛡️', preco: 750000, tempoMs: 8 * 60 * 60 * 1000, bonus: '+ 20% de defesa contra outros jogadores' },
  estadio: { nome: 'Estádio', emoji: '🏟️', preco: 1200000, tempoMs: 12 * 60 * 60 * 1000, bonus: '+ 15% de coins em trabalhos e apostas' },
  apartamento: { nome: 'Apartamento', emoji: '🏢', preco: 1500000, tempoMs: 12 * 60 * 60 * 1000, bonus: '+50 População' },
  condominio: { nome: 'Condomínio de Luxo', emoji: '🏘️', preco: 3000000, tempoMs: 1 * 24 * 60 * 60 * 1000, bonus: '+200 População, +2.000 Impostos' },
  predio_comercial: { nome: 'Prédio Comercial', emoji: '🏬', preco: 5000000, tempoMs: 2 * 24 * 60 * 60 * 1000, bonus: '+5% em impostos' },
  banco_central: { nome: 'Banco Central', emoji: '🏦', preco: 15000000, tempoMs: 3 * 24 * 60 * 60 * 1000, bonus: '+10% em impostos' }
};

// =========================================
// FUNÇÕES AUXILIARES
// =========================================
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

function atualizarConstrucoes(sender) {
  const cidade = getCidade(sender);
  if (!cidade || !cidade.construindo) return cidade;

  let mudou = false;
  const agora = Date.now();

  for (const [id, info] of Object.entries(cidade.construindo)) {
    if (agora >= info.terminaEm) {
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
// MENU SEPARADO DA CIDADE
// =========================================
export async function executeMenuCidade(ctx) {
  const { client, msg, sender, jid } = ctx;

  const texto = `╭━━━〔 🏙️ *MENU CIDADE* 〕━━━╮\n` +
    `┃\n` +
    `┃  Bem-vindo ao sistema de cidades!\n` +
    `┃  Aqui você pode criar sua própria\n` +
    `┃  metrópole, construir prédios e\n` +
    `┃  arrecadar impostos.\n` +
    `┃\n` +
    `┃  💰 *Custo para fundar:* 2.500.000\n` +
    `┃\n` +
    `╰━━━━━━━━━━━━━━━━━━━━╯`;

  const secoes = [
    {
      titulo: "🏙️ 𝙂𝙀𝙍𝙀𝙉𝘾𝙄𝘼𝙍 ↴",
      linhas: [
        { titulo: "🏙️ MINHA CIDADE", descricao: "Ver status e construções", tag: "Status", id: `${PREFIX}cidade` },
        { titulo: "🏪 LOJA DA CIDADE", descricao: "Comprar prédios e casas", tag: "Loja", id: `${PREFIX}lojacidade` },
        { titulo: "💵 COLETAR IMPOSTOS", descricao: "Arrecadar dinheiro da cidade", tag: "Impostos", id: `${PREFIX}coletarimpostos` }
      ]
    },
    {
      titulo: "📊 𝙊𝙐𝙏𝙍𝙊𝙎 ↴",
      linhas: [
        { titulo: "🏆 RANKING DE CIDADES", descricao: "Ver as cidades mais ricas", tag: "Ranking", id: `${PREFIX}rankingcidade` },
        { titulo: "🏗️ CRIAR CIDADE", descricao: "Fundar uma nova cidade (2.5M)", tag: "Criar", id: `${PREFIX}criarcidade` }
      ]
    }
  ];

  const botoes = [ botaoLista('『 𝑨𝑩𝑹𝑰𝑹 𝑴𝑬𝑵𝑼 』', secoes) ];

  try {
    await enviarBotoes(client, jid, {
      titulo: '🏙️ Sistema de Cidades',
      corpo: texto,
      rodape: '© Pikachu Bot',
      mencoes: [sender],
      botoes
    }, msg);
  } catch {
    return ctx.reply(texto);
  }
}

// =========================================
// COMANDO: !cidade (VER STATUS UNIFICADO)
// =========================================
export async function executeCidade(ctx) {
  const { reply, sender, client, msg, jid } = ctx;
  let cidade = atualizarConstrucoes(sender);

  if (!cidade) {
    return reply(`❌ Você ainda não tem uma cidade!\n💡 Crie uma usando: ${PREFIX}criarcidade <nome>`);
  }

  // Puxa informações do sistema antigo (caso existam)
  const pop = calcularPopulacao(cidade);
  const nivel = calcularNivelCidade(cidade);
  const renda = calcularRenda(cidade);
  const felicidade = calcularFelicidade(cidade);

  const construcoesProntas = Object.keys(cidade.edificios || {}).filter(k => cidade.edificios[k] === true);
  const emConstrucao = Object.entries(cidade.construindo || {});
  
  let texto = `╭━━━〔 🏙️ *SUA CIDADE* 〕━━━╮\n` +
    `┃\n` +
    `┃ 👑 *Nome:* ${cidade.nome}\n` +
    `┃ 📊 *Nível:* ${nivel.nivel} (${nivel.nome} ${nivel.emoji})\n` +
    `┃ 👥 *População:* ${pop.toLocaleString('pt-BR')}\n` +
    `┃ 😊 *Felicidade:* ${felicidade}/100\n` +
    `┃ 💰 *Tesouro:* ${(cidade.banco || 0).toLocaleString('pt-BR')} coins\n` +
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
    return { titulo: `${v.emoji} ${v.nome}`, descricao: 'Já construído ✅', tag: "Construído", id: 'ja_construido' };
  }

  if (construindo) {
    return { titulo: `${v.emoji} ${v.nome}`, descricao: `Em construção... (${formatarTempo(construindo.terminaEm - Date.now())})`, tag: "Construindo", id: 'em_construcao' };
  }

  return { titulo: `${v.emoji} ${v.nome}`, descricao: `Preço: ${v.preco.toLocaleString('pt-BR')} | Demora: ${formatarTempo(v.tempoMs)}`, tag: "Comprar", id: `${PREFIX}comprarconstrucao ${id}` };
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

  if (cidade.edificios && cidade.edificios[edificioKey]) return reply(`❌ Você já construiu o(a) *${edificio.nome}*!`);
  if (cidade.construindo && cidade.construindo[edificioKey]) return reply(`❌ O(a) *${edificio.nome}* já está em construção!`);

  if ((cidade.banco || 0) < edificio.preco) {
    return reply(`❌ *SALDO INSUFICIENTE*\n\n🏗️ Construção: ${edificio.emoji} ${edificio.nome}\n💰 Custo: ${edificio.preco.toLocaleString('pt-BR')} coins\n🏦 Seu tesouro: ${(cidade.banco || 0).toLocaleString('pt-BR')} coins\n\n💡 Deposite moedas na cidade primeiro!`);
  }

  cidade.banco -= edificio.preco;
  if (!cidade.construindo) cidade.construindo = {};
  
  cidade.construindo[edificioKey] = { terminaEm: Date.now() + edificio.tempoMs };
  salvarCidade(sender, cidade);

  return reply(`🚧 *CONSTRUÇÃO INICIADA!*\n\n🏗️ Obra: ${edificio.emoji} *${edificio.nome}*\n💰 Custo pago: ${edificio.preco.toLocaleString('pt-BR')} coins\n⏳ Tempo de espera: *${formatarTempo(edificio.tempoMs)}*\n\n✨ Bônus ao terminar: ${edificio.bonus}\n\n💡 Use ${PREFIX}cidade para acompanhar o tempo.`);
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

  const CUSTO = 2500000; 
  if (user.coins < CUSTO) return reply(`❌ Criar uma cidade custa ${CUSTO.toLocaleString('pt-BR')} coins.\n💼 Seu saldo: ${user.coins.toLocaleString('pt-BR')}`);

  user.coins -= CUSTO;
  salvarUsuario(sender, user);

  const novaCidade = criarCidade(sender, nome, sender);
  novaCidade.edificios = {};
  novaCidade.construindo = {};
  novaCidade.banco = 0;
  novaCidade.ultimoImposto = 0;
  salvarCidade(sender, novaCidade);

  return reply(`🏙️ *CIDADE FUNDADA!*\n\n👑 Nome: *${nome}*\n💰 Custo: ${CUSTO.toLocaleString('pt-BR')} coins\n\n💡 Use ${PREFIX}menucidade para ver as opções.`);
}

// =========================================
// COMANDO: !coletarimpostos
// =========================================
export async function executeColetarImpostos(ctx) {
  const { reply, sender } = ctx;
  const cidade = atualizarConstrucoes(sender);

  if (!cidade) return reply(`❌ Você não tem uma cidade.`);

  const agora = Date.now();
  const cooldown = 12 * 60 * 60 * 1000;

  if (agora - (cidade.ultimoImposto || 0) < cooldown) {
    const restante = Math.ceil((cooldown - (agora - cidade.ultimoImposto)) / 60000);
    return reply(`⏳ A prefeitura está fechada! Volte em *${restante} minutos* para coletar impostos.`);
  }

  // Baseado na renda calculada + bônus do sistema novo
  let ganho = calcularRenda(cidade) * 12; // 12 horas de renda
  if (ganho < 5000) ganho = 5000; // Mínimo
  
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

  return reply(`💵 *IMPOSTOS COLETADOS!*\n\n🏙️ Cidade: *${cidade.nome}*\n💰 Ganho base: +${(ganho - (cidade.edificios?.prefeitura ? 5000 : 0)).toLocaleString('pt-BR')} coins\n` + (textoBonus ? `✨ Bônus:\n${textoBonus}` : '') + `\n🏦 Tesouro Atual: *${cidade.banco.toLocaleString('pt-BR')} coins*`);
}

// =========================================
// RANKING DE CIDADES
// =========================================
export async function executeRankingCidade(ctx) {
  const { reply } = ctx;
  const cidades = listarCidades();
  
  if (!cidades || cidades.length === 0) return reply('❌ Nenhuma cidade foi criada ainda!');
  cidades.sort((a, b) => (b.banco || 0) - (a.banco || 0));
  
  let texto = `🏆 *RANKING DE CIDADES (TOP 10)*\n\n`;
  const limite = Math.min(10, cidades.length);
  
  for (let i = 0; i < limite; i++) {
    const c = cidades[i];
    const medalha = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`;
    texto += `${medalha} *${c.nome}* (Dono: @${(c.dono || c.jid || '').split('@')[0]})\n`;
    texto += `   🏦 Tesouro: ${(c.banco || 0).toLocaleString('pt-BR')} | 🏗️ ${Object.keys(c.edificios || {}).length} Construções\n\n`;
  }

  return reply(texto, { mentions: cidades.map(c => c.dono || c.jid) });
}

// =========================================
// FUNÇÕES ANTIGAS (PARA NÃO QUEBRAR O INDEX.JS)
// =========================================
export async function executeConstruir(ctx) {
  const { reply, sender, q } = ctx;
  const cidade = getCidade(sender);
  if (!cidade) return reply('❌ Você não tem uma cidade.');
  
  const estruturaKey = q.trim().toLowerCase();
  const estrutura = ESTRUTURAS[estruturaKey];
  if (!estrutura) return reply(`❌ Estrutura inválida. Use ${PREFIX}cidade para ver a lista.`);

  const qtd = cidade.estruturas[estruturaKey]?.quantidade || 0;
  const custo = estrutura.precoBase * (qtd + 1);

  if (cidade.impostosAcumulados < custo) { // Usando impostosAcumulados como saldo da cidade no sistema antigo
    return reply(`❌ Saldo insuficiente. Custa ${custo.toLocaleString('pt-BR')} coins.`);
  }

  cidade.impostosAcumulados -= custo;
  if (!cidade.estruturas[estruturaKey]) cidade.estruturas[estruturaKey] = { quantidade: 0, nivel: 1 };
  cidade.estruturas[estruturaKey].quantidade += 1;

  salvarCidade(sender, cidade);
  return reply(`✅ Você construiu *${estrutura.emoji} ${estrutura.nome}*!`);
}

export async function executeDemolir(ctx) {
  const { reply, sender, q } = ctx;
  const cidade = getCidade(sender);
  if (!cidade) return reply('❌ Você não tem uma cidade.');
  
  const estruturaKey = q.trim().toLowerCase();
  if (!cidade.estruturas[estruturaKey] || cidade.estruturas[estruturaKey].quantidade <= 0) {
    return reply('❌ Você não tem essa estrutura.');
  }

  cidade.estruturas[estruturaKey].quantidade -= 1;
  if (cidade.estruturas[estruturaKey].quantidade === 0) delete cidade.estruturas[estruturaKey];

  salvarCidade(sender, cidade);
  return reply(`🗑️ Estrutura demolida.`);
}

export async function executeMelhorarEstrutura(ctx) {
  const { reply, sender, q } = ctx;
  const cidade = getCidade(sender);
  if (!cidade) return reply('❌ Você não tem uma cidade.');
  
  const estruturaKey = q.trim().toLowerCase();
  const est = cidade.estruturas[estruturaKey];
  if (!est || est.quantidade <= 0) return reply('❌ Você não tem essa estrutura.');
  
  const custo = ESTRUTURAS[estruturaKey].precoBase * 2 * est.nivel;
  if (cidade.impostosAcumulados < custo) return reply(`❌ Custa ${custo} para melhorar.`);

  cidade.impostosAcumulados -= custo;
  est.nivel += 1;
  salvarCidade(sender, cidade);
  return reply(`⬆️ Estrutura melhorada para o nível ${est.nivel}!`);
}

export async function executeProposta(ctx) {
  const { reply, sender } = ctx;
  const cidade = getCidade(sender);
  if (!cidade) return reply('❌ Você não tem uma cidade.');

  // Gera uma nova proposta manualmente (se o DB permitir)
  if (cidade.propostas && cidade.propostas.length > 0) {
    const p = cidade.propostas[0];
    return reply(`🤝 *PROPOSTA PENDENTE*\n\n${p.emoji} ${p.nome} (${p.empresario})\n💰 Oferta: ${p.oferta.toLocaleString('pt-BR')} coins\n\nUse ${PREFIX}aceitarproposta ou ${PREFIX}recusarproposta`);
  }

  const nova = sortearEmpresario();
  if (!cidade.propostas) cidade.propostas = [];
  cidade.propostas.push({ id: Date.now(), ...nova, propostaEm: Date.now(), expiraEm: Date.now() + (24*60*60*1000) });
  salvarCidade(sender, cidade);

  return reply(`🤝 *NOVA PROPOSTA RECEBIDA!*\n\n${nova.emoji} ${nova.nome} (${nova.empresario})\n💰 Oferta: ${nova.oferta.toLocaleString('pt-BR')} coins\n\nUse ${PREFIX}aceitarproposta ou ${PREFIX}recusarproposta`);
}

export async function executeAceitarProposta(ctx) {
  const { reply, sender } = ctx;
  const cidade = getCidade(sender);
  if (!cidade || !cidade.propostas || cidade.propostas.length === 0) return reply('❌ Sem propostas pendentes.');

  const p = cidade.propostas.shift();
  cidade.impostosAcumulados = (cidade.impostosAcumulados || 0) + p.oferta;
  cidade.bonusPopulacao = (cidade.bonusPopulacao || 0) + p.bonusPopulacao;
  cidade.bonusFelicidade = (cidade.bonusFelicidade || 0) + p.bonusFelicidade;
  cidade.bonusRenda = (cidade.bonusRenda || 0) + p.bonusRenda;
  
  salvarCidade(sender, cidade);
  return reply(`✅ Proposta de ${p.nome} aceita! Você recebeu ${p.oferta.toLocaleString('pt-BR')} coins.`);
}

export async function executeRecusarProposta(ctx) {
  const { reply, sender } = ctx;
  const cidade = getCidade(sender);
  if (!cidade || !cidade.propostas || cidade.propostas.length === 0) return reply('❌ Sem propostas pendentes.');

  const p = cidade.propostas.shift();
  salvarCidade(sender, cidade);
  return reply(`❌ Proposta de ${p.nome} recusada.`);
      }

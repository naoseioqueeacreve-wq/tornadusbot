import { PREFIX } from '../../config.js';
import { enviarBotoes, botaoResposta } from '../../functions/botoes.js';
import { isOwner } from '../../functions/permissions.js';
import fs from 'node:fs';

export async function executeAtualizacao(ctx) {
  const { client, jid, msg, reply, args, sender } = ctx;
  
  // Trava de segurança: só o dono pode usar
  if (!isOwner(sender)) return reply('❌ Apenas o dono do bot pode usar este comando.');

  // Opção: verificar
  if (args[0] === 'verificar') {
    await reply('🔍 *VERIFICANDO...*\nBuscando novas versões no servidor, aguarde.');
    try {
      const { execSync } = await import('node:child_process');
      execSync('git fetch');
      const status = execSync('git status -uno').toString();
      
      if (status.includes('up to date') || status.includes('em dia') || status.includes('nada a consolidar')) {
        await reply('✅ *TUDO ATUALIZADO!*\nSeu bot já está rodando na versão mais recente.');
      } else {
        await reply('⚠️ *ATUALIZAÇÃO DISPONÍVEL!*\nUse o botão "Atualizar o Bot" no comando `!atualizacao` para baixar.');
      }
    } catch (e) {
      await reply('❌ Ocorreu um erro ao verificar as atualizações. Verifique se o Git está instalado na hospedagem.');
    }
    return;
  }

  // Opção: baixar (Chama o seu update.js)
  if (args[0] === 'baixar') {
    await reply('🔄 *Iniciando atualização...*\nBuscando mudanças no GitHub. Por favor, aguarde alguns segundos.');
    
    try {
      // Puxa a função do seu arquivo src/update.js
      const { atualizarBot } = await import('../../update.js');
      const resultadoUpdate = await atualizarBot();
      
      await reply(resultadoUpdate.mensagem);
      
      if (resultadoUpdate.sucesso) {
        await reply('♻️ Reiniciando o bot para aplicar o código novo...');
        setTimeout(() => {
          process.exit(0); // Desliga o bot para a hospedagem ligar de novo
        }, 5000);
      }
    } catch (e) {
      await reply('❌ Erro ao tentar atualizar. Verifique o console da hospedagem.');
      console.error(e);
    }
    return;
  }

  // Opção: novidades
  if (args[0] === 'novidades') {
    const changelog = `✨ *O QUE HÁ DE NOVO?* ✨\n\n` +
      `📌 *Última Atualização:*\n` +
      `> 🤖 Sistema de Botões Interativos adicionados ao menu.\n` +
      `> ⚡ Agora você pode Capturar Pokémon usando botões.\n` +
      `> 🎰 Novos botões para Apostar e Investir no RPG.\n` +
      `> 🛡️ Opções de menus aleatórios para facilitar a navegação.\n` +
      `> 💸 Sistema de PIX e transferências otimizado.\n` +
      `> 🎵 Novo comando de figurinha com áudio.\n` +
      `> 💱 Novo sistema de Câmbio (Coins para PokéCoins).\n` +
      `> 🎣 Sistema de pesca reformulado com varas, iscas e novos peixes.\n` +
      `> 🏙️ Novo sistema de Cidades com construções e tempo de espera.\n` +
      `> 🤔 Sistema de busca por comandos (Você quis dizer?).\n\n` +
      `_Fique de olho, novidades são adicionadas toda semana!_`;
    
    return reply(changelog);
  }

  // Se a pessoa só digitar "!atualizacao", mostra os botões
  const botoesAtualizacao = [
    botaoResposta('🔍 Verificar Atualizações', `${PREFIX}atualizacao verificar`),
    botaoResposta('📥 Atualizar o Bot', `${PREFIX}atualizacao baixar`),
    botaoResposta('✨ O que há de novo?', `${PREFIX}atualizacao novidades`)
  ];
  
  await enviarBotoes(client, jid, {
    titulo: '⚙️ Central de Atualizações',
    corpo: '🤖 *PAINEL DE CONTROLE DO DONO*\n\nEscolha uma das opções abaixo para gerenciar o seu bot:',
    rodape: '© Pikachu Bot',
    botoes: botoesAtualizacao
  }, msg);
}

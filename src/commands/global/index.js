import * as pokemon from './pokemon.js';
import * as raid from './raid.js';
import * as rpg from './rpg.js';
import * as rpgExtras from './rpgExtras.js';
import * as rpgAvancado from './rpgAvancado.js';
import * as extras from './extras.js';
import * as fazenda from './fazenda.js';
import * as cidade from './cidade.js';
import * as cambio from './cambio.js';
import * as game from './game.js';
export const comandosGlobal = {
  'pokemon': pokemon.executePokemon, 'meuspokemons': pokemon.executeMeusPokemons, 'trocar': pokemon.executeTrocar,
  'alimentar': pokemon.executeAlimentar, 'batalhapokemon': pokemon.executeBatalhaPokemon,
  'ataque1': (ctx) => pokemon.executeAtaque(ctx, 1), 'ataque2': (ctx) => pokemon.executeAtaque(ctx, 2), 'ataque3': (ctx) => pokemon.executeAtaque(ctx, 3),
  'lojapokemon': pokemon.executeLojaPokemon, 'lojapokebola': pokemon.executeLojaPokebola, 'comprar': pokemon.executeComprar,
  'capturar': pokemon.executeCapturar, 'ativarspawn': pokemon.executeAtivarSpawn, 'desativarspawn': pokemon.executeDesativarSpawn,
  'raid': raid.executeRaid, 'passe': raid.executePasse, 'comprarpasse': raid.executeComprarPasse,
  'ativarraid': raid.executeAtivarRaid, 'desativarraid': raid.executeDesativarRaid, 'forcarraid': raid.executeForcarRaid,
  'perfilrpg': rpg.executePerfil, 'apostar': rpg.executeApostar, 'investir': rpg.executeInvestir, 'roubar': rpg.executeRoubar,
  'pix': rpg.executePix, 'banco': rpg.executeBanco, 'trabalhar': rpg.executeTrabalhar, 'empregos': rpg.executeEmpregos,
  'adotar': rpg.executeAdotar, 'pets': rpg.executePets, 'trocarpet': rpg.executeTrocarPet, 'batalhapet': rpg.executeBatalhaPet,
  'comprarcasa': rpg.executeComprarCasa, 'casas': rpg.executeCasas,
  'pescar': rpgExtras.executePescar, 'aquario': rpgExtras.executeAquario, 'venderpeixes': rpgExtras.executeVenderPeixes,
  'lojapesca': rpgExtras.executeLojaPesca, 'comprarvara': rpgExtras.executeComprarVara, 'comprarisca': rpgExtras.executeComprarIsca,
  'criarcla': rpgExtras.executeCriarCla, 'entrarcla': rpgExtras.executeEntrarCla, 'saircla': rpgExtras.executeSairCla,
  'meucla': rpgExtras.executeMeuCla, 'rankingclas': rpgExtras.executeRankingClas, 'casar': rpgExtras.executeCasar,
  'divorciar': rpgExtras.executeDivorciar, 'meucasamento': rpgExtras.executeMeuCasamento,
  'explorar': rpgAvancado.executeExplorar, 'abrircaixa': rpgAvancado.executeAbrirCaixa, 'inventario': rpgAvancado.executeInventario,
  'arena': rpgAvancado.executeArena, 'rankingarena': rpgAvancado.executeRankingArena,
  'meunivel': extras.executeMeuNivel, 'lojapocoes': extras.executeLojaPocoes, 'comprarpocao': extras.executeComprarPocao,
  'meusbuffs': extras.executeMeusBuffs, 'emprestimo': extras.executeEmprestimo, 'pagaremprestimo': extras.executePagarEmprestimo,
  'fazendas': fazenda.executeFazendas, 'comprarfazenda': fazenda.executeComprarFazenda, 'minhafazenda': fazenda.executeMinhaFazenda,
  'lojaanimais': fazenda.executeLojaAnimais, 'compraranimal': fazenda.executeComprarAnimal, 'melhorias': fazenda.executeMelhorias,
  'comprarmelhoria': fazenda.executeComprarMelhoria, 'coletar': fazenda.executeColetar,
  'cidade': cidade.executeCidade, 'lojacidade': cidade.executeLojaCidade, 'comprarconstrucao': cidade.executeComprarConstrucao,
  'criarcidade': cidade.executeCriarCidade, 'coletarimpostos': cidade.executeColetarImpostos, 'rankingcidade': cidade.executeRankingCidade,
  'propostas': cidade.executePropostas, 'aceitarproposta': cidade.executeAceitarProposta, 'recusarproposta': cidade.executeRecusarProposta,
  'cambio': cambio.executeCambio, 'cambiar': cambio.executeCambio, 'trocarpokecoins': cambio.executeCambio,
  'menugame': game.executeMenuGame, 'daily': game.executeDaily
};

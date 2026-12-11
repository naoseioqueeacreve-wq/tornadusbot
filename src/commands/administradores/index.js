import * as adm from './adm.js';
import * as adminExtras from './admin_extras.js';
import * as cargos from './cargos.js';
import * as gestao from './gestao.js';
import * as aluguel from './aluguel.js';
import * as aluguelDebug from './aluguel_debug.js';
export const comandosAdmin = {
  'modoparceria': adm.executeModoParceria, 'addparceria': adm.executeAddParceria, 'delparceria': adm.executeDelParceria,
  'lista-parceria': adm.executeListaParceria, 'ban': adm.executeBan, 'setfotogp': adm.executeSetFotoGP, 'setnomegp': adm.executeSetNomeGP,
  'antipalavrao': adminExtras.executeAntiPalavrao, 'addpalavra': adminExtras.executeAddPalavra, 'delpalavra': adminExtras.executeDelPalavra,
  'listapalavras': adminExtras.executeListaPalavras, 'bemvindo': adminExtras.executeBemVindo, 'setlegenda': adminExtras.executeSetLegenda,
  'setfotobv': adminExtras.executeSetFotoBV, 'abrir': adminExtras.executeAbrir, 'fechar': adminExtras.executeFechar,
  'admins': adminExtras.executeChamarAdmins, 'mute': adminExtras.executeMute, 'desmute': adminExtras.executeDesmute,
  'sorteio': adminExtras.executeSorteio, 'botadm': adminExtras.executeBotAdm, 'antifake': adminExtras.executeAntiFake,
  'antibot': adminExtras.executeAntiBot, 'advertir': adminExtras.executeAdvertir, 'warn': adminExtras.executeAdvertir,
  'rmwarn': adminExtras.executeRemoverWarn, 'limparwarns': adminExtras.executeLimparWarns, 'warns': adminExtras.executeVerWarns,
  'listarwarns': adminExtras.executeListarWarns,
  'promover': cargos.executePromover, 'rebaixar': cargos.executeRebaixar, 'apagar': cargos.executeApagar, 'todos': cargos.executeTodos, 'hidetag': cargos.executeHidetag,
  'autofechar': gestao.executeAutoFechar, 'atividade': gestao.executeAtividade, 'inativos': gestao.executeInativos,
  'rminativos': gestao.executeRmInativos, 'setregras': gestao.executeSetRegras, 'regras': gestao.executeRegras, 'delregras': gestao.executeDelRegras,
  'aluguelglobal': aluguel.executeAluguelGlobal, 'aluguel': aluguel.executeAluguel, 'rg_aluguel': aluguel.executeRgAluguel,
  'rm_aluguel': aluguel.executeRmAluguel, 'rn_aluguel': aluguel.executeRnAluguel,
  'listar_alugueis': aluguelDebug.executeListarAlugueis, 'limpar_alugueis': aluguelDebug.executeLimparAlugueis
};

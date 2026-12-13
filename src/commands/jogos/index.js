import * as jogos from './jogos.js';
import * as jogos2 from './jogos2.js';
import * as fnaf from './fnaf.js';
import * as game from './game.js';

export const comandosJogos = {
  // ================= JOGOS CLÁSSICOS (jogos.js) =================
  'velha': jogos.executeVelha, 
  'jogarvelha': jogos.executeJogarVelha, 
  'pararvelha': jogos.executePararVelha,
  'quebracabeca': jogos.executeQuebraCabeca, 
  'quebra-cabeca': jogos.executeQuebraCabeca, 
  'responder': jogos.executeResponder, 
  'pararquebra': jogos.executePararQuebra,
  'vdd': jogos.executeVDD, 
  'vd': jogos.executeVDDResponder, 
  'verdadedesafio': jogos.executeVDDResponder,
  'eununca': jogos.executeEuNunca, 
  'eu-nunca': jogos.executeEuNunca, 
  'forca': jogos.executeForca,
  'forcaunica': jogos.executeForcaIndividual, 
  'forca-unica': jogos.executeForcaIndividual, 
  'letra_forca': jogos.executeLetra, 
  'pararforca': jogos.executePararForca,
  'quizanimal': jogos.executeQuizAnimal, 
  'quiz': jogos.executeQuizAnimal, 
  'responderquiz': jogos.executeResponderQuiz, 
  'pararquiz': jogos.executePararQuiz,
  'abracar': jogos.executeAbracar, 
  'beijar': jogos.executeBeijar, 
  'elogiar': jogos.executeElogiar, 
  'ship': jogos.executeShip,

  // ================= JOGOS 2 E MEDIDORES (jogos2.js) =================
  'ppt': jogos2.executePPT, 
  'adivinha': jogos2.executeAdivinha, 
  'chutar': jogos2.executeChutar,
  'roleta-russa': jogos2.executeRoletaRussa, 
  'roletarussa': jogos2.executeRoletaRussa, 
  '21': jogos2.executeBlackjack, 
  'blackjack': jogos2.executeBlackjack,
  'palavra': jogos2.executePalavra, 
  'desembaralhar': jogos2.executeDesembaralhar, 
  'anagrama': jogos2.executeAnagrama, 
  'resp-anagrama': jogos2.executeRespAnagrama,
  'matematica': jogos2.executeMatematica, 
  'resp-matematica': jogos2.executeRespMatematica, 
  'bandeira': jogos2.executeBandeira, 
  'resp-bandeira': jogos2.executeRespBandeira,
  'memoria': jogos2.executeMemoria, 
  'resp-memoria': jogos2.executeRespMemoria, 
  'stop': jogos2.executeStop, 
  'resp-stop': jogos2.executeRespStop,

  // 🟢 NOVOS MEDIDORES COM BARRA (jogos2.js)
  'bonito': jogos2.executeBonito, 
  'bonita': jogos2.executeBonito, 
  'beleza': jogos2.executeBonito,
  'qi': jogos2.executeQI, 
  'inteligencia': jogos2.executeQI,
  'azar': jogos2.executeAzar,
  'carisma': jogos2.executeCarisma,
  'fedorento': jogos2.executeFedorento, 
  'fedor': jogos2.executeFedorento,

  // ================= FNAF (fnaf.js) =================
  'modofnaf': fnaf.executeFNAFStart, 
  'vercamera': fnaf.executeVerCamera, 
  'fecharcamera': fnaf.executeFecharCamera,
  'porta': fnaf.executePorta, 
  'luz': fnaf.executeLuz, 
  'statusfnaf': fnaf.executeStatusFNAF,

  // ================= MENU GAME E DAILY (game.js) =================
  'menugame': game.executeMenuGame, 
  'daily': game.executeDaily
};

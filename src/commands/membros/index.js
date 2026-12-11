import * as utilidades from './utilidades.js';
import * as novos from './novos.js';
import * as membros from './membros.js';
import * as perfil from './perfil.js';
import * as afk from './afk.js';
import * as religiao from './religiao_cmd.js';
import * as papas from './papas.js';
import * as santuario from './santuario.js';
import * as bispo from './bispo.js';
import * as padre from './padre.js';
import * as santododia from './santododia.js';
import * as dna from './dna.js';
import * as stickers from './stickers.js';
import * as audiosticker from './audiosticker.js';
import * as toimage from './toimage.js';
import * as togif from './togif.js';
export const comandosMembros = {
  'id': utilidades.executeId, 'info': utilidades.executeInfo, 'uptime': utilidades.executeUptime,
  'convite': utilidades.executeConvite, 'meusdados': utilidades.executeMeusDados, 'dado': utilidades.executeDado,
  'moeda': utilidades.executeMoeda, 'sorte': utilidades.executeSorte, 'simounao': utilidades.executeSimOuNao,
  'piada': utilidades.executePiada, 'curiosidade': utilidades.executeCuriosidade,
  'raspadinha': novos.executeRaspadinha, 'cassino': novos.executeCassino, 'duelo': novos.executeDuelo,
  'presentear': novos.executePresentear, 'top': novos.executeTop, 'topmoney': novos.executeTopMoney,
  'calc': novos.executeCalc, 'clima': novos.executeClima, 'sigla': novos.executeSigla, 'gay': novos.executeGay,
  'corno': novos.executeCorno, 'beijo': novos.executeBeijo,
  'data': membros.executeData, 'hora': membros.executeHora, 'idade': membros.executeIdade, 'imc': membros.executeIMC,
  'porcentagem': membros.executePorcentagem, 'regra3': membros.executeRegra3, 'juros': membros.executeJuros,
  'senha': membros.executeSenha, 'sortear': membros.executeSortear, 'escolher': membros.executeEscolher,
  'contar': membros.executeContar, 'inverter': membros.executeInverter, 'maiusculo': membros.executeMaiusculo,
  'minusculo': membros.executeMinusculo, 'morse': membros.executeMorse, 'binario': membros.executeBinario,
  'base64': membros.executeBase64, 'validarcpf': membros.executeValidarCPF, 'quem': membros.executeQuem,
  'perfil': perfil.executePerfilGlobal, 'afk': afk.executeAfk, 'afklista': afk.executeAfkLista,
  'religiao': religiao.executeReligiao, 'papa': papas.executePapa, 'santuario': santuario.executeSantuario,
  'bispo': bispo.executeBispo, 'padre': padre.executePadre, 'santododia': santododia.executeSantoDoDia,
  'dna': dna.executeDNA,
  's': stickers.executeSticker, 'sticker': stickers.executeSticker, 'fig': stickers.executeSticker,
  'take': stickers.executeTake, 'brat': stickers.executeBrat, 'bratverde': stickers.executeBratVerde,
  'bratvideo': stickers.executeBratVideo, 'audiosticker': audiosticker.executeAudioSticker,
  'toimage': toimage.executeToImage, 'togif': togif.executeToGif
};

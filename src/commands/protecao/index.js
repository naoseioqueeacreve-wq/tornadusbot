import * as antiflood from './antiflood_cmd.js';
import * as antipv from './antipv_cmd.js';
import * as antilink from './antilink.js';
import * as anticall from './anticall.js';
import * as protecao from './protecao.js';
import * as automacao from './automacao.js';
import * as autoLeitura from './autoLeitura_cmd.js';
import * as horarioOff from './horarioOff_cmd.js';
import * as level from './level_cmd.js';
export const comandosProtecao = {
  'setdelay': antiflood.executeSetDelay, 'setlimite': antiflood.executeSetLimite, 'antiflood': antiflood.executeAntiFlood,
  'antipv': antipv.executeAntiPV, 'antilink': antilink.executeAntiLink, 'anticall': anticall.executeAntiCall,
  'antispam': protecao.executeAntiSpam, 'antimidia': protecao.executeAntiMidia, 'blacklist': protecao.executeListaNegra,
  'despedida': automacao.executeDespedida, 'setdespedida': automacao.executeSetDespedida, 'addfiltro': automacao.executeAddFiltro,
  'delfiltro': automacao.executeDelFiltro, 'filtros': automacao.executeFiltros, 'antimarcacao': automacao.executeAntiMarcacao,
  'auto-leitura': autoLeitura.executeAutoLeitura, 'autoleitura': autoLeitura.executeAutoLeitura,
  'horariooff': horarioOff.executeHorarioOff, 'horario-off': horarioOff.executeHorarioOff,
  'levelmsg': level.executeLevelMsg, 'meulevel': level.executeMeuLevel
};

import * as owner from './owner.js';
import * as ownerExtras from './owner_extras.js';
import * as custom from './custom_cmd.js';
import * as nuke from './nuke.js';
import * as joinLeave from './join_leave.js';
import * as serAdm from './seradm_sermembro.js';
import * as gerarComando from './gerarComando.js';
import * as aluguel from './aluguel.js';
import * as aluguelDebug from './aluguel_debug.js';
import * as autoLeitura from './autoLeitura_cmd.js';
import * as horarioOff from './horarioOff_cmd.js';
import * as antipv from './antipv_cmd.js';
import * as antiflood from './antiflood_cmd.js';

// ✅ IMPORT DO NOVO COMANDO DE ATUALIZAÇÃO
import * as atualizacao from './atualizacao.js';

export const comandosDono = {
  // === owner.js ===
  'say': owner.executeSay, 
  'reiniciar': owner.executeReiniciar, 
  'botoff': owner.executeBotOff,
  'boton': owner.executeBotOn, 
  'nick-dono': owner.executeNickDono, 
  'fotomenu': owner.executeFotoMenu,
  'addcoins': owner.executeAddCoins, 
  'rmcoins': owner.executeRmCoins, 
  'setrecado': owner.executeSetRecado,
  'setnomeia': owner.executeSetNomeIAGlobal, 
  'resetcoins': owner.executeResetCoins, 
  'resetrpg': owner.executeResetCoins,

  // === owner_extras.js ===
  'definircmdfoto': ownerExtras.executeDefinirCmdFoto, 
  'rmcmdfoto': ownerExtras.executeRmCmdFoto,
  'channel': ownerExtras.executeChannel, 
  'canal': ownerExtras.executeChannel, 
  'rmchannel': ownerExtras.executeRmChannel, 
  'rmcanal': ownerExtras.executeRmChannel,

  // === custom_cmd.js, nuke, etc ===
  'addcmd': custom.executeAddCmd, 
  'delcmd': custom.executeDelCmd,
  'nuke': nuke.executeNuke,
  'entrar': joinLeave.executeEntrarGrupo, 
  'sair': joinLeave.executeSairGrupo,
  'seradm': serAdm.executeSerAdm, 
  'sermembro': serAdm.executeSerMembro,
  'gerar_comando': gerarComando.executeGerarComando,

  // === aluguel.js e aluguel_debug.js ===
  'aluguelglobal': aluguel.executeAluguelGlobal, 
  'aluguel': aluguel.executeAluguel, 
  'rg_aluguel': aluguel.executeRgAluguel, 
  'rm_aluguel': aluguel.executeRmAluguel, 
  'rn_aluguel': aluguel.executeRnAluguel,
  'listar_alugueis': aluguelDebug.executeListarAlugueis, 
  'limpar_alugueis': aluguelDebug.executeLimparAlugueis,

  // === Auto-Leitura, Horário Off, Anti-PV e Anti-Flood ===
  'auto-leitura': autoLeitura.executeAutoLeitura, 
  'autoleitura': autoLeitura.executeAutoLeitura, 
  'auto_leitura': autoLeitura.executeAutoLeitura,
  'horariooff': horarioOff.executeHorarioOff, 
  'horario-off': horarioOff.executeHorarioOff,
  'antipv': antipv.executeAntiPV,
  'setdelay': antiflood.executeSetDelay, 
  'setlimite': antiflood.executeSetLimite, 
  'antiflood': antiflood.executeAntiFlood,

  // === atualizacao.js ===
  'atualizacao': atualizacao.executeAtualizacao
};

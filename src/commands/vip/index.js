import * as vipCmd from './vip_cmd.js';
import * as vipFuncs from './vip_funcs.js';

export const comandosVip = {
  // --- vip_cmd.js ---
  'addvip': vipCmd.executeAddVIP,
  'addcmdvip': vipCmd.executeAddCmdVIP,
  'rmcmdvip': vipCmd.executeRmCmdVIP,

  // --- vip_funcs.js ---
  'vipinfo': vipFuncs.executeVipInfo,
  'vipsenha': vipFuncs.executeVipSenha,
  'vipqr': vipFuncs.executeVipQR,
  'vipcifrar': vipFuncs.executeVipCifrar,
  'vipdecifrar': vipFuncs.executeVipDecifrar,
  'vipemoji': vipFuncs.executeVipEmoji
};

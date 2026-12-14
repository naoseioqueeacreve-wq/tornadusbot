import * as menu from './menu.js';
import * as game from './menuGame.js';
import * as rpg from './menuRPG.js';
import * as cidade from './menuCidade.js';
import * as pokemon from './menuPokemon.js';
import * as membros from './menuMembros.js';
import * as admin from './menuAdmin.js';
import * as dono from './menuDono.js';
import * as vip from './menuVIP.js';
import * as religioso from './menuReligioso.js';
import * as catolico from './menuCatolico.js';
import * as baixar from './menuBaixar.js';
import * as lista from './menuLista.js';
import * as botoes from './menuBotoes.js';

export const comandosMenu = {
  'menu': menu.executeMenu,
  'help': menu.executeMenu,
  'menutexto': menu.executeMenu,
  'menuadmin': admin.executeMenuAdmin,
  'menurg': rpg.executeMenuRPG,
  'menucidade': cidade.executeMenuCidade,
  'menupokemon': pokemon.executeMenuPokemon,
  'menupoke': pokemon.executeMenuPokemon,
  'menumembros': membros.executeMenuMembros,
  'menureligioso': religioso.executeMenuReligioso,
  'menucatolico': catolico.executeMenuCatolico,
  'menuvip': vip.executeMenuVIP,
  'menudono': dono.executeMenuOwner,
  'menubaixar': baixar.executeMenuBaixar,
  'menudownload': baixar.executeMenuBaixar,
  'menulista': lista.executeMenuLista,
  'menu2': lista.executeMenuLista,
  'ping': botoes.executePing,
  'menugame': game.executeMenuGame,
  'menubotoes': menu.executeMenu
};

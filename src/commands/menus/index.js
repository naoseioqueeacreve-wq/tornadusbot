import * as menu from './menu.js';
import * as menuBotoes from './menuBotoes.js';
export const comandosMenu = {
  'menu': menu.executeMenu, 'menuadmin': menu.executeMenuAdmin, 'menurg': menu.executeMenuRPG,
  'menucidade': menu.executeMenuCidade, 'menupokemon': menu.executeMenuPokemon,
  'menumembros': menu.executeMenuMembros, 'menureligioso': menu.executeMenuReligioso,
  'menucatolico': menu.executeMenuCatolico, 'menuvip': menu.executeMenuVIP,
  'menudono': menu.executeMenuOwner, 'menubaixar': menu.executeMenuBaixar,
  'menulista': menu.executeMenuLista, 'menubotoes': menuBotoes.executeMenuBotoes,
  'ping': menuBotoes.executePing, 'help': menu.executeMenu
};

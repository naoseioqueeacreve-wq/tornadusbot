import fs from 'node:fs';
import { PREFIX } from '../../config.js';
import { getVIPCommands } from '../../functions/vipDB.js';
import { botaoResposta } from '../../functions/botoes.js';

export function getFotoMenu(nomeMenu) {
  const caminho = `./src/assets/menus/${nomeMenu}.jpg`;
  if (fs.existsSync(caminho)) return fs.readFileSync(caminho);
  return null;
}

export function filtrarMenuVIP(texto) {
  const vips = getVIPCommands();
  if (vips.length === 0) return texto;
  const linhas = texto.split('\n');
  const filtradas = linhas.filter(linha => {
    return !vips.some(vip => linha.includes(`/${vip}`));
  });
  return filtradas.join('\n');
}

export function gerarBotoesAleatorios(menuAtual) {
  const menusDisponiveis = [
    { id: 'menu', text: '🏠 MENU PRINCIPAL' },
    { id: 'menurg', text: '🗡️ MENU RPG' },
    { id: 'menucidade', text: '🏙️ MENU CIDADE' },
    { id: 'menugame', text: '🎮 MENU GAME' },
    { id: 'menupokemon', text: '⚡ MENU POKÉMON' },
    { id: 'menubaixar', text: '📥 MENU DOWNLOADS' },
    { id: 'menumembros', text: '👥 MENU MEMBROS' },
    { id: 'menureligioso', text: '🕊️ MENU RELIGIOSO' },
    { id: 'menucatolico', text: '⛪ MENU CATÓLICO' },
    { id: 'menuvip', text: '💎 MENU VIP' }
  ];

  const menusFiltrados = menusDisponiveis.filter(m => m.id !== menuAtual);
  const sorteados = menusFiltrados.sort(() => 0.5 - Math.random()).slice(0, 2);
  return sorteados.map(m => botaoResposta(m.text, `${PREFIX}${m.id}`));
}

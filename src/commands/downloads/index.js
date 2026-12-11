import * as baixar from './baixar.js';
import * as pesquisas from './pesquisas.js';
import * as play from './play.js';
export const comandosDownloads = {
  'ytmp3': baixar.executeYtmp3, 'ytmp4': baixar.executeYtmp4, 'snapchat': baixar.executeSnapchat,
  'gdrive': baixar.executeGdrive, 'reddit': baixar.executeReddit, 'play-video': pesquisas.executePlayVideo,
  'animal': pesquisas.executeAnimal, 'playlist-spotify': pesquisas.executePlaylistSpotify, 'play': play.executePlay
};

import type { Speed } from '../worker/protocol.ts';
import type { Lang } from './lang/index.ts';

/** Opções do jogador, guardadas no aparelho. Uma opção nova (o volume, por exemplo) é um campo aqui e o seu valor padrão. */
export interface Settings { lang: Lang; mapText: 'small' | 'medium' | 'large'; speed: Speed; pauseOnNews: boolean }
const DEFAULTS: Settings = { lang: 'pt-BR', mapText: 'medium', speed: 1, pauseOnNews: false };
const KEY = 'politia.settings';

/** O que foi guardado por cima do padrão: opções guardadas por uma versão anterior não têm os campos novos. */
export function loadSettings(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS; // sem armazenamento, ou texto ilegível
  }
}
export function storeSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // sem armazenamento a opção vale até fechar a página
  }
}

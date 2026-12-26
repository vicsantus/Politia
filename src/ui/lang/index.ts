// Idiomas. Um idioma novo é um arquivo com todas as chaves do português (o tipo cobra as que faltarem) e uma linha em DICTS.
// `t` é lido uma vez, na carga da página: trocar de idioma recarrega o jogo. Assim constantes de módulo, como as de text.ts, podem vir para cá sem mudar quem as usa.
import { loadSettings } from '../settings.ts';
import { ptBR } from './pt-BR.ts';

export type Dict = typeof ptBR;
const DICTS = { 'pt-BR': ptBR } satisfies Record<string, Dict>;
export type Lang = keyof typeof DICTS;
export const t: Dict = DICTS[loadSettings().lang] ?? ptBR;

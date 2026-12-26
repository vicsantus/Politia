import { useState } from 'react';
import type { Country } from '../engine/types.ts';
import { t } from './lang/index.ts';
import { ARCH } from './text.ts';

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
/** Países vivos com o texto no nome, sem diferenciar acentos nem maiúsculas. Quem começa com ele vem antes. */
export function findCountries(countries: Country[], text: string, max = 6): Country[] {
  const q = plain(text), at = (c: Country) => plain(c.name).indexOf(q);
  return q ? countries.filter((c) => c.alive && at(c) >= 0).sort((a, b) => +(at(a) > 0) - +(at(b) > 0) || a.name.localeCompare(b.name, 'pt-BR')).slice(0, max) : [];
}

/** Lupa junto do zoom. Fechada, ocupa um botão; aberta, um campo no topo do mapa. */
export function Search({ countries, onPick }: { countries: Country[]; onPick: (id: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  if (text === null)
    return (
      <button className="search-open" aria-label={t.search.open} onClick={() => setText('')}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l5 5" /></svg>
      </button>
    );
  const found = findCountries(countries, text), pick = (id: number) => (setText(null), onPick(id));
  return (
    <form
      className="search"
      role="search"
      onKeyDown={(e) => e.key === 'Escape' && setText(null)}
      onSubmit={(e) => {
        e.preventDefault();
        if (found.length) pick(found[0].id);
      }}
    >
      <div className="search-bar">
        <input autoFocus type="text" enterKeyHint="search" autoComplete="off" aria-label={t.search.label} placeholder={t.search.label} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="button" aria-label={t.search.close} onClick={() => setText(null)}>✕</button>
      </div>
      {found.map((c) => (
        <button key={c.id} type="button" onClick={() => pick(c.id)}>
          <strong>{c.name}</strong> <span className="muted">{ARCH[c.archetype]}</span>
        </button>
      ))}
      {text.trim() && !found.length && <p className="muted" role="status">{t.search.none}</p>}
    </form>
  );
}

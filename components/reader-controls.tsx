'use client';

import { useEffect, useState } from 'react';
import { Bookmark, ListPlus } from 'lucide-react';
import { saveReader, togglePath, useReader } from '@/lib/reader-state';

export function Visit({ href }: { href: string }) {
  useEffect(() => {
    saveReader((state) => state.visited.includes(href) ? state : { ...state, visited: [...state.visited, href] });
  }, [href]);
  return null;
}

export function Favorite({ href, readingList = false }: { href: string; readingList?: boolean }) {
  const state = useReader();
  const field = readingList ? 'readingList' : 'favorites';
  const active = state[field].includes(href);
  const Icon = readingList ? ListPlus : Bookmark;
  return <button type="button" className="control" aria-pressed={active} onClick={() => togglePath(field, href)}>
    <Icon size={17} aria-hidden /> {readingList ? 'Список чтения' : 'Избранное'}
  </button>;
}

export function Spoiler({ work, after, children }: { work: string; after: number; children: React.ReactNode }) {
  const reader = useReader();
  const [explicit, setExplicit] = useState(false);
  if (explicit || (reader.spoilers[work] ?? 0) >= after) return children;
  return <div className="notice"><p>Этот фрагмент раскрывает события поздних глав.</p><button type="button" className="control" onClick={() => setExplicit(true)}>Показать фрагмент</button></div>;
}

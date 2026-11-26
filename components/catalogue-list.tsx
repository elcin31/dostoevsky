'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { SearchItem } from '@/lib/catalogue';

export const normalize = (value: string) => value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();

export default function CatalogueList({ items, facet = 'group', initial = '' }: { items: SearchItem[]; facet?: 'group' | 'meta'; initial?: string }) {
  const [query, setQuery] = useState(initial);
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(24);
  const categories = useMemo(() => [...new Set(items.map((item) => item[facet]).filter(Boolean))].sort((a, b) => a!.localeCompare(b!, 'ru')), [items, facet]);
  const filtered = useMemo(() => {
    const tokens = normalize(query).split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      const haystack = normalize([item.title,item.description,item.meta,item.group,item.keywords].join(' '));
      return (!category || item[facet] === category) && tokens.every((token) => haystack.includes(token));
    });
  }, [category, facet, items, query]);

  return <>
    <div className="list-filter">
      <label>Поиск<input type="search" name="q" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} placeholder="Введите слово или имя…" /></label>
      {categories.length > 1 && <label>Раздел<select value={category} onChange={(event) => { setCategory(event.target.value); setLimit(24); }}><option value="">Все</option>{categories.map((name) => <option key={name}>{name}</option>)}</select></label>}
    </div>
    <p className="meta" role="status">Найдено материалов: {filtered.length}</p>
    {filtered.length === 0 ? <p className="notice">Попробуйте другое слово или измените фильтр.</p> : <ul className="catalogue">
      {filtered.slice(0, limit).map(({ href,title,description,meta,group }) => <li key={href}>
        <Link href={href} prefetch={false}><span className="meta">{meta ?? group}</span><div><h2>{title}</h2><p>{description}</p></div><ArrowUpRight size={18} aria-hidden /></Link>
      </li>)}
    </ul>}
    {filtered.length > limit && <button type="button" className="control" onClick={() => setLimit(limit + 24)}>Показать ещё</button>}
  </>;
}

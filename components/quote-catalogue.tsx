'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Download } from 'lucide-react';
import type { Quotation } from '@/lib/quotes';
import { useReader } from '@/lib/reader-state';
import { normalize } from './catalogue-list';
import { Favorite, Spoiler } from './reader-controls';
import { quotationReveals } from '@/lib/quote-spoilers';

async function saveImage(quote: Quotation) {
  await document.fonts.load('500 58px "Cormorant Garamond"');
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.fillStyle = '#142538';
  context.fillRect(0,0,1200,900);
  context.strokeStyle = '#94764c';
  context.lineWidth = 2;
  context.strokeRect(36,36,1128,828);
  context.fillStyle = '#ccb28a';
  context.font = '25px "Golos Text", sans-serif';
  context.fillText('DOSTOEVSKY',100,132);
  context.fillStyle = '#f3eddf';
  context.font = '500 58px "Cormorant Garamond", serif';
  let line = '';
  let height = 260;
  for (const word of ('«'+quote.text+'»').split(' ')) {
    const candidate = line ? line + ' ' + word : word;
    if (line && context.measureText(candidate).width > 1000) {
      context.fillText(line,100,height);
      height += 66;
      line = word;
    } else line = candidate;
  }
  context.fillText(line,100,height);
  context.fillStyle = '#ccb28a';
  context.font = '26px "Golos Text", sans-serif';
  context.fillText([quote.speaker,'«'+quote.workTitle+'»'].filter(Boolean).join(' · '),100,776,1000);
  const image = document.createElement('a');
  image.download = 'dostoevsky-'+quote.id+'.png';
  image.href = canvas.toDataURL('image/png');
  image.click();
}

export function QuoteCard({ quote }: { quote: Quotation }) {
  const excerpt = <div><blockquote>«{quote.text}»</blockquote>
    <p>{[quote.speaker,quote.workTitle,'раздел '+quote.chapter].filter(Boolean).join(' · ')}</p>
    <p>{quote.context}</p>
    <div className="quote-actions">
      <a className="control" href={quote.source}>Первоисточник</a>
      <Link className="control" href={'/library/'+quote.work+'?chapter='+quote.chapter+'&paragraph='+quote.paragraph}>Читать в главе</Link>
      <Favorite href={quote.href}/>
      <button className="control" type="button" onClick={()=>void saveImage(quote)}><Download size={16} aria-hidden /> Скачать изображение</button>
    </div></div>;
  return <article>
    <p className="meta">{quote.topic}</p>
    {quotationReveals(quote.work,quote.chapter) ? <Spoiler work={quote.work} after={quote.chapter}>{excerpt}</Spoiler> : excerpt}
  </article>;
}

export default function QuoteCatalogue({ quotes }: { quotes: Quotation[] }) {
  const [query,setQuery] = useState('');
  const [scope,setScope] = useState('featured');
  const [topic,setTopic] = useState('');
  const [work,setWork] = useState('');
  const [limit,setLimit] = useState(20);
  const state = useReader();
  const bookNames = [...new Set(quotes.map((quote)=>quote.workTitle))];
  const filtered = quotes.filter((quote)=>
    (!work || work === quote.workTitle) && (!topic || topic === quote.topic) &&
    (scope !== 'favorites' || state.favorites.includes(quote.href)) &&
    (scope !== 'featured' || quote.featured || !!query.trim() || !!work || !!topic) &&
    normalize([quote.text,quote.speaker,quote.workTitle,quote.topic].join(' ')).includes(normalize(query))
  );
  return <>
    <div className="list-filter">
      <label>Поиск<input type="search" value={query} onChange={(event)=>{setQuery(event.target.value);setLimit(20);}} /></label>
      <label>Произведение<select value={work} onChange={(event)=>{setWork(event.target.value);setLimit(20);}}><option value="">Все</option>{bookNames.map((title)=><option key={title}>{title}</option>)}</select></label>
      <label>Тема<select value={topic} onChange={(event)=>{setTopic(event.target.value);setLimit(20);}}><option value="">Все</option>{Array.from(new Set(quotes.map((quote)=>quote.topic))).sort((a,b)=>a.localeCompare(b,'ru')).map((name)=><option key={name}>{name}</option>)}</select></label>
      <label>Подборка<select value={scope} onChange={(event)=>{setScope(event.target.value);setLimit(20);}}><option value="featured">Редакционная подборка</option><option value="all">Все фрагменты</option><option value="favorites">Избранное</option></select></label>
    </div>
    <p className="meta" role="status">Найдено фрагментов: {filtered.length}</p>
    <ul className="catalogue quote-list">{filtered.slice(0,limit).map((quote)=><li key={quote.id}><QuoteCard quote={quote} /></li>)}</ul>
    {filtered.length > limit && <button className="control" type="button" onClick={()=>setLimit(limit+20)}>Показать ещё</button>}
  </>;
}

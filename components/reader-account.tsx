'use client';

import Link from 'next/link';
import { useState } from 'react';
import { chapterLabel,type Chapter } from '@/lib/editions';
import { parseReader,saveReader,useReader,type SavedNote } from '@/lib/reader-state';

type ReadingWork = { id:string; title:string };
function readerLink(work: string, chapter: number, paragraph = '') {
  const query = new URLSearchParams({ chapter:String(chapter+1) });
  if (paragraph) query.set('paragraph',paragraph);
  return '/library/'+work+'?'+query.toString();
}

export default function ReaderAccount({ titles, works }: { titles: Record<string,string>; works: ReadingWork[] }) {
  const state = useReader();
  const [status,setStatus] = useState('');
  const [importFile,setImportFile] = useState<File|null>(null);
  const [work,setWork] = useState(works[0]?.id ?? '');
  const [loaded,setLoaded] = useState<{ work:string; chapters:Chapter[] } | null>(null);
  const [failure,setFailure] = useState('');
  const chapters = loaded?.work===work ? loaded.chapters : [];
  const position = state.spoilers[work] ?? 0;

  function exportData() {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
    link.href = url;
    link.download = 'dostoevsky-reading.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    setStatus('Данные подготовлены к скачиванию.');
  }
  async function importData() {
    if (!importFile) return;
    if (importFile.size > 5 * 1024 * 1024) { setStatus('Выберите JSON-файл объёмом до 5 МБ.'); return; }
    try {
      const incoming = parseReader(await importFile.text());
      saveReader((existing)=>{
        const progress = {...existing.progress};
        for (const [id,entry] of Object.entries(incoming.progress)) {
          if (entry.updated >= (progress[id]?.updated ?? 0)) progress[id] = entry;
        }
        const spoilers = {...existing.spoilers};
        for (const [id,entry] of Object.entries(incoming.spoilers)) spoilers[id] = Math.max(spoilers[id] ?? 0,entry);
        const merge = <T,>(oldItems: T[],newItems: T[],id: (item:T)=>string) =>
          [...new Map([...oldItems,...newItems].map((item)=>[id(item),item])).values()];
        return { version:1, progress, spoilers, settings:incoming.settings,
          favorites:merge(existing.favorites,incoming.favorites,(value)=>value),
          readingList:merge(existing.readingList,incoming.readingList,(value)=>value),
          visited:merge(existing.visited,incoming.visited,(value)=>value),
          bookmarks:merge(existing.bookmarks,incoming.bookmarks,(value)=>value.id),
          notes:merge(existing.notes,incoming.notes,(value)=>value.id),
        };
      });
      setStatus('Данные объединены с сохранёнными ранее.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Файл не удалось прочитать.'); }
  }
  async function openChapters() {
    setFailure('');
    try {
      const response = await fetch('/api/editions/'+work);
      if (!response.ok) throw new Error();
      setLoaded({work,chapters:await response.json() as Chapter[]});
    } catch { setFailure('Оглавление не загрузилось. Повторите попытку.'); }
  }
  const linkList = (items: string[],fallback:string) => items.length ?
    <ul className="plain-links">{items.map((href)=><li key={href}><Link href={href}>{titles[href] ?? href}</Link></li>)}</ul> : <p>{fallback}</p>;
  const noteList = (items: SavedNote[],fallback:string) => items.length ?
    <ul className="plain-links">{items.map(({ id,work,chapter,paragraph,excerpt,note })=><li key={id}><Link href={readerLink(work,chapter,paragraph)}>
      <span>{titles['/works/'+work] ?? work}<small>Раздел {chapter+1}{note || excerpt ? ' · '+(note || excerpt) : ''}</small></span>
    </Link></li>)}</ul> : <p>{fallback}</p>;
  return <>
    <section className="notice"><h2 className="text-4xl">Защита от спойлеров</h2><p className="mt-2">Отметьте последнюю прочитанную главу. Поздние эпизоды можно также открыть отдельно.</p>
      <div className="list-filter mt-3">
        <label>Произведение<select value={work} onChange={(event)=>{setWork(event.target.value);setFailure('');}}>{works.map(({id,title})=><option value={id} key={id}>{title}</option>)}</select></label>
        {chapters.length > 0 ? <label>Прочитано до<select value={Math.min(position,chapters.length)} onChange={(event)=>saveReader((current)=>({...current,spoilers:{...current.spoilers,[work]:Number(event.target.value)}}))}>
          <option value={0}>Ещё не читал</option>{chapters.map((chapter,index)=><option value={index+1} key={index}>{chapterLabel(work,chapter,index)}</option>)}
        </select></label> : <button className="control" type="button" onClick={()=>void openChapters()}>Загрузить оглавление</button>}
      </div>
      {failure && <p role="status">{failure}</p>}
    </section>
    <div className="paired-sections mt-8">
      <section><h2>Продолжить чтение</h2>{Object.keys(state.progress).length ? <ul className="plain-links">
        {Object.entries(state.progress).sort(([,a],[,b])=>b.updated-a.updated).map(([id,entry])=><li key={id}><Link href={readerLink(id,entry.chapter,entry.paragraph)}><span>{titles['/works/'+id] ?? id}<small>Раздел {entry.chapter+1}</small></span></Link></li>)}
      </ul> : <p>Откройте произведение в <Link className="text-link" href="/library">библиотеке</Link>.</p>}</section>
      <section><h2>Список чтения</h2>{linkList(state.readingList,'Добавьте книгу со страницы произведения.')}</section>
      <section><h2>Избранное</h2>{linkList(state.favorites,'Здесь появятся сохранённые произведения, герои и цитаты.')}</section>
      <section><h2>Закладки</h2>{noteList(state.bookmarks,'Закладки сохраняются из читалки.')}</section>
      <section><h2>Личные заметки</h2>{noteList(state.notes,'Сохраните заметку или выделение в читалке.')}</section>
      <section><h2>Изученные материалы</h2><p className="meta">Открыто страниц: {state.visited.length}</p>{linkList(state.visited.slice(-12).reverse(),'Здесь появятся недавно открытые статьи.')}</section>
    </div>
    <section className="notice mt-8">
      <h2 className="text-4xl">Перенос данных</h2>
      <div className="list-filter mt-3">
        <button className="control" type="button" onClick={exportData}>Экспортировать JSON</button>
        <label>Импорт из файла<input type="file" accept=".json,application/json" onChange={(event)=>setImportFile(event.target.files?.[0] ?? null)} /></label>
        <button className="control" type="button" disabled={!importFile} onClick={()=>void importData()}>Импортировать</button>
      </div>
      <p role="status">{status}</p>
    </section>
  </>;
}

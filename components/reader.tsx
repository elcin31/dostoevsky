'use client';

import { Bookmark, Expand, Highlighter, NotebookPen, Settings2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { chapterLabel, type Chapter } from '@/lib/editions';
import { saveReader, useReader, type ReaderState, type SavedNote } from '@/lib/reader-state';
import { normalize } from './catalogue-list';

type Target = { chapter: number; paragraph: string };

export default function Reader({work}: {work: string}) {
  const saved = useReader();
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [target, setTarget] = useState<Target>({ chapter:0, paragraph:'' });
  const [query, setQuery] = useState('');
  const [settings, setSettings] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [selection, setSelection] = useState<{ paragraph:string; excerpt:string } | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLElement>(null);
  const settingsValue = saved.settings;

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/editions/'+work,{ signal: controller.signal }).then((response) => {
      if (!response.ok) throw new Error('Не удалось загрузить текст.');
      return response.json() as Promise<Chapter[]>;
    }).then((data) => {
      if (!data.length) throw new Error('Текст пуст.');
      setChapters(data);
      setError(false);
    }).catch((cause: unknown) => {
      if (!(cause instanceof Error && cause.name === 'AbortError')) setError(true);
    });
    return () => controller.abort();
  }, [work, attempt]);

  useEffect(() => {
    if (ready || !chapters.length) return;
    const loc = new URLSearchParams(window.location.search);
    const explicit = loc.has('chapter') ? Number(loc.get('chapter')) - 1 : NaN;
    const position = saved.progress[work];
    const chapter = Number.isInteger(explicit) ? explicit : position?.chapter ?? 0;
    const paragraph = loc.get('paragraph') ?? (position?.chapter === chapter ? position.paragraph : '');
    setTarget({ chapter: Math.min(Math.max(0, chapter), chapters.length - 1), paragraph });
    setReady(true);
  }, [ready, chapters, saved.progress, work]);

  useEffect(() => {
    if (!ready || !target.paragraph) return;
    const node = document.getElementById('reader-'+target.paragraph);
    node?.scrollIntoView({ block: 'start' });
  }, [target, ready]);

  const current = chapters[target.chapter];

  useEffect(() => {
    if (!ready || !current || !paper.current) return;
    const article = paper.current;
    const scrollSurface = surface.current;
    const blocks = Array.from(article.querySelectorAll<HTMLParagraphElement>('[data-paragraph]'));
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last = target.paragraph;

    function remember() {
      const top = Math.min(125, window.innerHeight * .22);
      const passage = article.getBoundingClientRect();
      if (passage.top > top || passage.bottom < top) return;
      const visible = blocks.find((block) => block.getBoundingClientRect().bottom >= top);
      const paragraph = visible?.dataset.paragraph;
      if (!paragraph || paragraph === last) return;
      last = paragraph;
      saveReader((state) => ({ ...state, progress: { ...state.progress,
        [work]: { chapter: target.chapter, paragraph, updated: Date.now() },
      } }));
    }
    function onScroll() {
      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(remember, 190);
    }
    function onPageHide() {
      if (timer !== undefined) remember();
    }

    window.addEventListener('scroll', onScroll, { passive:true });
    scrollSurface?.addEventListener('scroll', onScroll, { passive:true });
    window.addEventListener('pagehide', onPageHide);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      window.removeEventListener('scroll',onScroll);
      scrollSurface?.removeEventListener('scroll',onScroll);
      window.removeEventListener('pagehide',onPageHide);
    };
  }, [ready,current,target.chapter,target.paragraph,work]);
  const hits = useMemo(() => {
    const needle = normalize(query);
    if (needle.length < 2) return [];
    const results: { chapter:number; id:string; text:string }[] = [];
    for (const [chapter, data] of chapters.entries()) {
      for (const paragraph of data.paragraphs) {
        const index = normalize(paragraph.text).indexOf(needle);
        if (index !== -1) {
          results.push({chapter,id:paragraph.id,text:paragraph.text.slice(Math.max(0,index-40),index+95)});
          if (results.length === 35) return results;
        }
      }
    }
    return results;
  }, [chapters, query]);

  const changeSetting = (value: Partial<ReaderState['settings']>) => saveReader((state) => ({ ...state, settings: {...state.settings,...value} }));

  function go(chapter: number, paragraph = '', scroll = true) {
    setSelection(null);
    setTarget({ chapter, paragraph });
    saveReader((state) => ({...state, progress:{...state.progress,[work]:{chapter,paragraph,updated:Date.now()}}}));
    const url = new URL(window.location.href);
    url.searchParams.set('chapter', String(chapter + 1));
    if (paragraph) url.searchParams.set('paragraph',paragraph);
    else url.searchParams.delete('paragraph');
    window.history.replaceState(null,'',url);
    if (scroll && !paragraph) paper.current?.scrollIntoView({ block: 'start' });
  }
  function captureSelection() {
    const picked = window.getSelection();
    if (!picked || picked.isCollapsed || !picked.anchorNode || !picked.focusNode) return;
    const anchor = picked.anchorNode.parentElement?.closest<HTMLParagraphElement>('p[data-paragraph]');
    const focus = picked.focusNode.parentElement?.closest('p[data-paragraph]');
    if (anchor && anchor === focus && paper.current?.contains(anchor) && anchor.dataset.paragraph) {
      setSelection({paragraph:anchor.dataset.paragraph,excerpt:picked.toString().trim().slice(0,5000)});
      setStatus('Фрагмент выбран.');
    }
  }
  function mark(kind: 'bookmarks' | 'notes') {
    if (kind === 'notes' && !note.trim() && !selection) {
      setStatus('Введите заметку или выделите фрагмент текста.');
      return;
    }
    const cursor = saved.progress[work];
    const readingParagraph = cursor?.chapter === target.chapter ? cursor.paragraph : '';
    const paragraph = selection?.paragraph || readingParagraph || target.paragraph || current.paragraphs[0]?.id || '';
    const item: SavedNote = { id: crypto.randomUUID(), work, chapter:target.chapter, paragraph, excerpt:selection?.excerpt ?? '', note: kind === 'notes' ? note.trim() : '' };
    saveReader((state)=>({...state,[kind]:[...state[kind],item],progress:{...state.progress,[work]:{chapter:target.chapter,paragraph,updated:Date.now()}}}));
    setStatus(kind === 'bookmarks' ? 'Закладка сохранена.' : 'Фрагмент или заметка сохранены.');
    if (kind === 'notes') { setNote('');setNoteOpen(false); }
  }
  function finish() {
    const position = target.chapter + 1;
    saveReader((state)=>({...state,spoilers:{...state.spoilers,[work]:Math.max(state.spoilers[work] ?? 0, position)}}));
    setStatus('Глава отмечена прочитанной.');
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (surface.current?.requestFullscreen) await surface.current.requestFullscreen();
      else setStatus('Полноэкранный режим недоступен в этом браузере.');
    } catch { setStatus('Полноэкранный режим недоступен в этом браузере.'); }
  }

  if (error) return <div className="notice"><p>Текст не загрузился.</p><button className="control" type="button" onClick={() => {setError(false);setAttempt(attempt+1);}}>Повторить</button></div>;
  if (!ready || !current) return <p className="notice" role="status">Загружается текст…</p>;
  const chapterNotes = saved.notes.filter((item)=>item.work===work && item.chapter===target.chapter && item.excerpt);
  return <div className="reader-surface" ref={surface} data-theme={settingsValue.theme}>
    <div className="reader-tools">
      <label className="field">Оглавление<select value={target.chapter} onChange={(event)=>go(Number(event.target.value), '', false)}>
        {chapters.map((chapter,index)=><option value={index} key={index}>{chapterLabel(work,chapter,index)}</option>)}
      </select></label>
      <button className="control" type="button" aria-pressed={settings} onClick={()=>setSettings(!settings)}><Settings2 size={17} aria-hidden /> Настройки</button>
      <button className="control" type="button" onClick={fullscreen}><Expand size={17} aria-hidden /> Полный экран</button>
    </div>
    {settings && <div className="reader-settings">
      <label className="field">Тема<select value={settingsValue.theme} onChange={(event)=>changeSetting({theme:event.target.value as ReaderState['settings']['theme']})}><option value="paper">Бумажная</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></label>
      <label className="field">Размер шрифта · {settingsValue.size}<input type="range" min="14" max="28" value={settingsValue.size} onChange={(event)=>changeSetting({size:Number(event.target.value)})} /></label>
      <label className="field">Межстрочный интервал · {settingsValue.spacing}<input type="range" min="1.4" max="2.5" step=".05" value={settingsValue.spacing} onChange={(event)=>changeSetting({spacing:Number(event.target.value)})} /></label>
      <label className="field">Ширина текста · {settingsValue.width}<input type="range" min="420" max="950" step="10" value={settingsValue.width} onChange={(event)=>changeSetting({width:Number(event.target.value)})} /></label>
    </div>}
    <div className="reader-tools mt-3">
      <label className="field">Поиск по тексту<input type="search" value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Слово из произведения…" /></label>
      <button className="control" type="button" onClick={()=>{captureSelection();mark('bookmarks');}}><Bookmark size={17} aria-hidden /> Закладка</button>
      <button className="control" type="button" onClick={()=>setNoteOpen(!noteOpen)} aria-expanded={noteOpen}><NotebookPen size={17} aria-hidden /> Заметка</button>
      {selection && <button className="control" type="button" onClick={()=>mark('notes')}><Highlighter size={17} aria-hidden /> Выделить</button>}
    </div>
    {normalize(query).length > 1 && <div className="reader-search-list">
      {hits.length ? hits.map((hit)=><button className="control reader-result" key={hit.chapter+':'+hit.id} type="button" onClick={()=>{go(hit.chapter,hit.id);setQuery('');}}>{chapterLabel(work,chapters[hit.chapter],hit.chapter)} · {hit.text}</button>) : <p>Совпадений нет.</p>}
    </div>}
    {noteOpen && <div className="mt-3">
      <label className="field">Заметка<textarea maxLength={5000} value={note} onChange={(event)=>setNote(event.target.value)} /></label>
      {selection && <p className="mt-2">Выделено: {selection.excerpt}</p>}
      <button className="control mt-2" type="button" onClick={()=>mark('notes')}>Сохранить</button>
    </div>}
    <p role="status" className="mt-2">{status}</p>
    <article className="reader-paper" ref={paper} style={{ maxWidth:settingsValue.width,fontSize:settingsValue.size,lineHeight:settingsValue.spacing }}
      onPointerUp={captureSelection} onKeyUp={captureSelection}>
      <h2>{chapterLabel(work,current,target.chapter)}</h2>
      {current.paragraphs.map(({id,text},index)=>{
        const snippet = chapterNotes.find((item)=>item.paragraph===id && text.includes(item.excerpt))?.excerpt;
        const start = snippet ? text.indexOf(snippet) : -1;
        return <p key={id+':'+index} id={'reader-'+id} data-paragraph={id}>{snippet && start >= 0 ? <>{text.slice(0,start)}<mark>{snippet}</mark>{text.slice(start+snippet.length)}</> : text}</p>;
      })}
    </article>
    <div className="reader-nav">
      {target.chapter > 0 && <button className="control" type="button" onClick={()=>go(target.chapter-1)}>Предыдущая глава</button>}
      <button className="control" type="button" onClick={finish}>Глава прочитана</button>
      {target.chapter + 1 < chapters.length && <button className="control" type="button" onClick={()=>{finish();go(target.chapter+1);}}>Следующая глава</button>}
      <a className="control" href={current.source}>Глава в РВБ</a>
    </div>
  </div>;
}

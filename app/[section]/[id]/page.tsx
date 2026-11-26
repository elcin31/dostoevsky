import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react';
import { catalogue, sections } from '@/lib/catalogue';
import { editionIds } from '@/lib/editions';
import { exhibitionStories } from '@/content/exhibition-stories';
import PageIntro from '@/components/page-intro';
import ExhibitImage from '@/components/exhibit-image';
import { Favorite, Spoiler, Visit } from '@/components/reader-controls';

function lookup(section: string, id: string) {
  const key = section === 'exhibitions' ? 'exhibits' : section;
  if (!Object.hasOwn(catalogue,key)) return;
  return catalogue[key as keyof typeof catalogue].find((entry) => entry.id === id);
}

export function generateStaticParams() {
  return Object.entries(catalogue).flatMap(([section, entries]) => entries.map(({ id }) => ({ section: section === 'exhibits' ? 'exhibitions' : section, id })));
}

export async function generateMetadata({params}: {params: Promise<{ section: string; id: string }> }): Promise<Metadata> {
  const { section,id } = await params;
  const entry = lookup(section,id);
  return entry ? { title: entry.title, description: entry.description } : {};
}

export default async function Material({params}: {params: Promise<{ section: string; id: string }> }) {
  const {section,id} = await params;
  const entry = lookup(section,id);
  if (!entry) notFound();
  const exhibition = section === 'exhibitions';
  const back = sections[exhibition ? 'exhibits' : section as keyof typeof sections][0];
  return <>
    <Visit href={entry.href} />
    <div className={exhibition ? 'exhibition-banner' : ''}>
      <PageIntro title={entry.title} description={entry.description} meta={entry.meta}>
        <Link className="text-link" href={'/'+section}><ArrowLeft size={16} aria-hidden /> {back}</Link>
        {section === 'works' && editionIds.includes(id) && <Link className="button button-ink" href={'/library/'+id}><BookOpen size={17} aria-hidden /> Читать оригинал</Link>}
        {(section === 'characters' || section === 'works') && <Favorite href={entry.href} />}
        {section === 'works' && <Favorite href={entry.href} readingList />}
        {section === 'atlas' && <Link className="text-link" href={'/atlas?place='+id}>Показать на карте <ArrowUpRight size={16} aria-hidden /></Link>}
      </PageIntro>
      {exhibition && entry.image && <div className="shell"><ExhibitImage image={entry.image} alt={entry.title} /></div>}
    </div>
    <div className="shell page-body article">
      <article className={exhibition ? 'article-main exhibition-body' : 'article-main'}>
        {!exhibition && entry.image && <ExhibitImage image={entry.image} alt={entry.title} />}
        {entry.sections.map(({ title,text,after }) => {
          const passage = <section><h2>{title}</h2><p>{text}</p></section>;
          return after && entry.work ? <Spoiler key={title} work={entry.work} after={after}>{passage}</Spoiler> : <section key={title}><h2>{title}</h2><p>{text}</p></section>;
        })}
        {exhibition && exhibitionStories[id]?.map((scene) => <section className="exhibition-scene" key={scene.title}>
          <h2>{scene.title}</h2>
          {scene.image && <ExhibitImage image={scene.image} alt={scene.title}/>}
          <p>{scene.text}</p>
          {scene.href && <Link className="text-link" href={scene.href}>{scene.linkTitle} <ArrowUpRight size={17} aria-hidden /></Link>}
        </section>)}
      </article>
      <aside className="article-aside">
        <h2>Источники</h2>
        {entry.sources.map(([title, url]) => <a key={title} href={url}>{title}</a>)}
        {entry.related && entry.related.length > 0 && <><h2 className="mt-5">По теме</h2>{entry.related.map((item) => <Link key={item.href} href={item.href}>{item.title}</Link>)}</>}
      </aside>
    </div>
  </>;
}

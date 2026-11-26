import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import PageIntro from '@/components/page-intro';
import CatalogueList from '@/components/catalogue-list';
import CatalogueFeature from '@/components/catalogue-feature';
import { catalogue, sections } from '@/lib/catalogue';

const supported = ['biography','works','characters','philosophy','thinkers','archive'] as const;
function isSupported(section: string): section is typeof supported[number] { return supported.some((item) => item === section); }

export function generateStaticParams() { return supported.map((section) => ({ section })); }

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  return isSupported(section) ? { title: sections[section][0], description: sections[section][1] } : {};
}

export default async function Catalogue({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isSupported(section)) notFound();
  const [title, description] = sections[section];
  const items = catalogue[section].map(({ href,title,description,group,meta }) => ({ href,title,description,group,meta }));
  return <>
    <PageIntro title={title} description={description}>
      {section === 'characters' && <Link className="button button-ink" href="/relationships">Граф персонажей <ArrowUpRight size={17} aria-hidden /></Link>}
      {section === 'biography' && <Link className="button button-ink" href="/timeline">Хронология <ArrowUpRight size={17} aria-hidden /></Link>}
      {section === 'works' && <Link className="button button-ink" href="/library">Читать произведения <ArrowUpRight size={17} aria-hidden /></Link>}
      {section === 'philosophy' && <><Link className="button button-ink" href="/concepts">Граф понятий <ArrowUpRight size={17} aria-hidden /></Link><Link className="text-link" href="/thinkers">Мировая философия <ArrowUpRight size={17} aria-hidden /></Link></>}
      {section === 'archive' && <Link className="button button-ink" href="/quotes">Энциклопедия цитат <ArrowUpRight size={17} aria-hidden /></Link>}
    </PageIntro>
    <div className="shell page-body"><CatalogueFeature section={section}/><CatalogueList items={items} facet={section === 'characters' ? 'meta' : 'group'} /></div>
  </>;
}

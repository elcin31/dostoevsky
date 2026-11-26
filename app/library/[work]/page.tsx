import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import PageIntro from '@/components/page-intro';
import Reader from '@/components/reader';
import { editionIds } from '@/lib/editions';
import { works } from '@/content/works';

export function generateStaticParams() { return editionIds.map((work) => ({work})); }
export async function generateMetadata({params}: {params: Promise<{ work: string }>}) {
  const { work } = await params;
  return { title: works.find(([id]) => id === work)?.[1] ?? 'Библиотека' };
}
export default async function Reading({params}: {params: Promise<{ work: string }>}) {
  const { work } = await params;
  const entry = works.find(([id]) => id === work);
  if (!entry || !editionIds.includes(work)) notFound();
  return <>
    <PageIntro title={entry[1]} meta={'Ф. М. Достоевский · '+entry[2]}>
      <Link className="text-link" href="/library"><ArrowLeft size={16} aria-hidden /> Библиотека</Link>
      <Link className="text-link" href={'/works/' + work}>О произведении</Link>
    </PageIntro>
    <div className="shell page-body"><Reader work={work} /></div>
  </>;
}

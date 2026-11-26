import Link from 'next/link';
import ExhibitImage from '@/components/exhibit-image';
import PageIntro from '@/components/page-intro';
import { catalogue, sections } from '@/lib/catalogue';
export const metadata = { title: 'Тематические выставки' };
export default function Exhibitions() {
  return <>
    <PageIntro title={sections.exhibits[0]} description={sections.exhibits[1]} />
    <div className="shell page-body exhibit-list">{catalogue.exhibits.map((entry) => <article key={entry.id}><Link href={entry.href}>
      <ExhibitImage image={entry.image!} alt={entry.title} /><h2>{entry.title}</h2><p>{entry.meta}</p>
    </Link></article>)}</div>
  </>;
}

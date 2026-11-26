import PageIntro from '@/components/page-intro';
import CatalogueList from '@/components/catalogue-list';
import { searchEntries } from '@/lib/catalogue';
import { quotes } from '@/lib/quotes';
import { quotationReveals } from '@/lib/quote-spoilers';
export const metadata = { title: 'Поиск по музею' };
export default async function SearchPage({searchParams}: {searchParams: Promise<{ q?: string }>}) {
  const { q } = await searchParams;
  const items = [...searchEntries(),...quotes.map((quote)=>({ href:quote.href,title:quotationReveals(quote.work,quote.chapter) ? 'Фрагмент из поздней главы' : quote.text,keywords:quote.text,description:quote.workTitle,group:'Цитаты',meta:quote.topic }))];
  return <><PageIntro title="Поиск по музею" description="Введите название, имя героя, историческое место, фразу или тему." /><div className="shell page-body"><CatalogueList items={items} initial={typeof q === 'string' ? q : ''} /></div></>;
}

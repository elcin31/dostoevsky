import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageIntro from '@/components/page-intro';
import { QuoteCard } from '@/components/quote-catalogue';
import { quotes } from '@/lib/quotes';

export function generateStaticParams() { return quotes.map(({id})=>({id})); }
export default async function QuotationPage({params}: {params: Promise<{ id:string }>}) {
  const {id} = await params;
  const quote = quotes.find((item)=>item.id===id);
  if (!quote) notFound();
  return <><PageIntro title="Цитата" description={quote.workTitle}><Link className="text-link" href="/quotes">Все цитаты</Link></PageIntro><div className="shell page-body"><ul className="catalogue quote-list"><li><QuoteCard quote={quote} /></li></ul></div></>;
}

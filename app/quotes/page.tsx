import PageIntro from '@/components/page-intro';
import QuoteCatalogue from '@/components/quote-catalogue';
import { quotes } from '@/lib/quotes';
export const metadata = { title: 'Цитаты Достоевского' };
export default function QuotesPage() {
  return <><PageIntro title="Энциклопедия цитат" description="Редакционная подборка с контекстом и указанием говорящего, а также указатель фрагментов академического текста. Каждая ссылка ведёт к абзацу в первоисточнике." />
    <div className="shell page-body"><QuoteCatalogue quotes={quotes} /></div></>;
}

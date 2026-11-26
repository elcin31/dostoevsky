import PageIntro from '@/components/page-intro';
import ReaderAccount from '@/components/reader-account';
import { searchEntries } from '@/lib/catalogue';
import { quotes } from '@/lib/quotes';
import { works } from '@/content/works';
import { editionIds } from '@/lib/editions';
export const metadata = { title:'Кабинет читателя' };
export default function Account() {
  const titles = Object.fromEntries([...searchEntries().map(({ href,title })=>[href,title]),...quotes.map(({href,text})=>[href,text])]);
  const readings = works.filter(([id])=>editionIds.includes(id)).map(([id,title])=>({id,title}));
  return <><PageIntro title="Кабинет читателя" description="Закладки, избранное и заметки сохраняются в этом браузере. Данные можно перенести в другой браузер с помощью файла." />
    <div className="shell page-body"><ReaderAccount titles={titles} works={readings} /></div></>;
}

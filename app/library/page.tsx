import CatalogueList from '@/components/catalogue-list';
import PageIntro from '@/components/page-intro';
import { works } from '@/content/works';
import { editionIds } from '@/lib/editions';
export const metadata = { title: 'Электронная библиотека' };
export default function Library() {
  const items = works.filter(([id]) => editionIds.includes(id)).map(([id,title,meta,group,,description])=>({ href:'/library/'+id,title,meta,group,description }));
  return <><PageIntro title="Электронная библиотека" description="Авторские тексты из академического 15-томного издания Науки в оцифровке Русской виртуальной библиотеки. Место чтения, закладки и заметки хранятся на этом устройстве." />
    <div className="shell page-body"><CatalogueList items={items} /></div></>;
}

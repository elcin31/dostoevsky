import PageIntro from '@/components/page-intro';
import Timeline from '@/components/timeline';
import CatalogueList from '@/components/catalogue-list';
import { events } from '@/content/history';
import { museumChronicle } from '@/content/chronicle-supplement';
export const metadata = { title: 'Хронология' };
export default function Chronicle() {
  const items = events.map(([year,title,category,id],index) => ({ group:category,title,description:category,meta:String(year),href:'/biography/'+id+'?event='+index }));
  return <>
    <PageIntro title="Хронология" meta="1821–1881" description="События жизни, публикации и исторический фон. Если указаны две даты, первая дана по старому стилю, дата в скобках — по новому." />
    <div className="shell page-body"><Timeline /><div className="mt-8"><CatalogueList items={items} /></div><a className="text-link" href={museumChronicle}>Хронология · Литературно-мемориальный музей Достоевского</a></div>
  </>;
}

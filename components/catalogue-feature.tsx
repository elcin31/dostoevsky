import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import ExhibitImage from './exhibit-image';
import { catalogue } from '@/lib/catalogue';

export default function CatalogueFeature({ section }: { section: string }) {
  if (section==='biography') return <div className="catalogue-feature biographical-feature">
    <ExhibitImage image="shapiro" alt="Фёдор Достоевский на фотографии Константина Шапиро" sizes="(max-width: 680px) 80vw, 24vw" />
    <div><h2>От Москвы до Кузнечного переулка</h2>
      <p>Детство в больничном флигеле, инженерная служба, каторга и возвращение к литературе. В конце маршрута — рабочий стол, за которым создавались «Братья Карамазовы».</p>
      <Link className="text-link" href="/biography/childhood">Начать с детства <ArrowUpRight size={17} aria-hidden /></Link>
    </div>
  </div>;
  const leads = section === 'works' ? ['poor-folk','crime','karamazov'] :
    section === 'characters' ? ['sonya','myshkin','ivan'] : [];
  if (leads.length) {
    const kind = section === 'works' ? 'works' : 'characters';
    return <div className={kind==='works' ? 'catalogue-shelf' : 'portrait-shelf'}>
      {leads.map((id)=>{
        const entry = catalogue[kind].find((item)=>item.id===id)!;
        return <article key={id}><Link href={entry.href}>
          <ExhibitImage image={entry.image!} alt={entry.title} sizes="(max-width: 680px) 100vw, 32vw" />
          <h2>{entry.title}</h2><p className="meta">{entry.meta}</p>
        </Link></article>;
      })}
    </div>;
  }
  if (section==='philosophy') return <div className="catalogue-feature thought-feature">
    <div><h2>Что значит быть свободным?</h2><p>Три точки входа в атлас: свобода в споре Подпольного, совесть во время следствия и право простить чужое страдание.</p></div>
    <div className="plain-links">{[['freedom','Свобода воли'],['conscience','Совесть'],['evil','Проблема зла']].map(([id,title])=><Link href={'/philosophy/'+id} key={id}>{title}<ArrowUpRight size={17} aria-hidden /></Link>)}</div>
  </div>;
  if (section==='archive') return <div className="catalogue-feature biographical-feature">
    <ExhibitImage image="manuscript-17" alt="Рукописный текст и рисунки Достоевского к «Братьям Карамазовым»" sizes="(max-width: 680px) 80vw, 24vw" />
    <div><h2>От рукописи к журнальной странице</h2><p>Лист с рисунками к «Братьям Карамазовым» позволяет увидеть работу писателя над рукописью рядом с его графическими набросками.</p>
      <Link className="text-link" href="/archive/manuscript-17">Открыть архивный лист <ArrowUpRight size={17} aria-hidden /></Link></div>
  </div>;
  return null;
}

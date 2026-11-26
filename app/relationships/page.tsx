import Link from 'next/link';
import PageIntro from '@/components/page-intro';
import NetworkGraph from '@/components/network';
import { relationships, relationshipTypes } from '@/content/relationships';
import { characters } from '@/content/characters';
import { works } from '@/content/works';
export const metadata = { title:'Граф персонажей' };
export default function RelationshipsPage() {
  const networks=Object.entries(relationships).map(([id,edges])=>{
    const ids=new Set(edges.flatMap(([from,to])=>[from,to]));
    return {id,label:works.find(([key])=>key===id)![1],edges,
      nodes:characters.filter(([key])=>ids.has(key)).map(([key,label])=>({id:key,label,href:'/characters/'+key}))};
  });
  return <><PageIntro title="Связи между героями" description="Выберите произведение и узел. Поздние связи открываются по мере чтения.">
    <Link className="text-link" href="/reader">Настроить защиту от спойлеров</Link>
  </PageIntro><div className="shell page-body"><NetworkGraph networks={networks} kinds={[...relationshipTypes]}/></div></>;
}

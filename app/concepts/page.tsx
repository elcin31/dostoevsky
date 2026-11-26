import Link from 'next/link';
import PageIntro from '@/components/page-intro';
import NetworkGraph from '@/components/network';
import { conceptEdges } from '@/content/relationships';
import { ideas } from '@/content/ideas';
export const metadata = { title:'Граф философских понятий' };
export default function Concepts() {
  const nodes=ideas.map(([id,label])=>({id,label,href:'/philosophy/'+id}));
  return <><PageIntro title="Граф философских понятий" description="Связи ведут от вопроса к сцене и от сцены к другому вопросу.">
    <Link className="text-link" href="/philosophy">Все исследования</Link>
  </PageIntro><div className="shell page-body"><NetworkGraph networks={[{ id:'concepts',label:'Философия',nodes,edges:conceptEdges }]} kinds={['Связь понятий']}/></div></>;
}

'use client';

import Link from 'next/link';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { select, zoom, zoomIdentity, type ZoomBehavior } from 'd3';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReader } from '@/lib/reader-state';
import type { Edge } from '@/content/relationships';

type Node = { id:string; label:string; href:string };
type Network = { id:string; label:string; nodes:Node[]; edges:Edge[] };

const colors = ['#493b24','#485c58','#8b3e34','#844938','#796135','#574568','#5c5739','#335871'];

export default function NetworkGraph({ networks, kinds }: { networks:Network[]; kinds:string[] }) {
  const [mode,setMode] = useState(0);
  const [filter,setFilter] = useState('');
  const [selected,setSelected] = useState(networks[0].nodes[0].id);
  const svg = useRef<SVGSVGElement>(null);
  const viewport = useRef<SVGGElement>(null);
  const behavior = useRef<ZoomBehavior<SVGSVGElement,unknown> | null>(null);
  const state = useReader();
  const network = networks[mode];
  const active = network.nodes.find((node)=>node.id===selected)!;
  const progress = state.spoilers[network.id] ?? 0;

  const edges = useMemo(()=>network.edges.filter(([, , type,, after]) => (!after || after<=progress) && (filter==='' || String(type)===filter)),[network.edges,progress,filter]);
  const layout = useMemo(()=>{
    const ids = new Map<string,{x:number;y:number}>();
    const nodes = network.nodes;
    const count = nodes.length;
    nodes.forEach((node,index)=>{
      const angle = 2*Math.PI*index/count-Math.PI/2;
      ids.set(node.id,{x:350+255*Math.cos(angle),y:210+153*Math.sin(angle)});
    });
    return ids;
  },[network.nodes]);

  useEffect(()=>{
    if (!svg.current || !viewport.current) return;
    const element = select(svg.current);
    const target = select(viewport.current);
    const control = zoom<SVGSVGElement,unknown>().extent([[0,0],[700,420]]).scaleExtent([.75,4])
      .filter((event: Event)=>event.type !== 'wheel')
      .on('zoom',(event)=>target.attr('transform',event.transform.toString()));
    element.call(control).on('dblclick.zoom',null);
    behavior.current=control;
    element.call(control.transform,zoomIdentity);
    return ()=>{element.on('.zoom',null);behavior.current=null;};
  },[mode]);

  function adjust(amount:number) {
    if (!svg.current || !behavior.current) return;
    const node=select(svg.current);
    if (amount===0) node.call(behavior.current.transform,zoomIdentity);
    else node.call(behavior.current.scaleBy,amount,[350,210]);
  }
  const adjacency = edges.filter(([a,b])=>a===selected || b===selected);

  return <>
    <div className="list-filter">
      {networks.length>1 && <label>Произведение<select value={mode} onChange={(event)=>{
        const next=Number(event.target.value);setMode(next);setSelected(networks[next].nodes[0].id);setFilter('');
      }}>{networks.map(({id,label},index)=><option key={id} value={index}>{label}</option>)}</select></label>}
      {kinds.length>1 && <label>Тип связей<select value={filter} onChange={(event)=>setFilter(event.target.value)}>
        <option value="">Все связи</option>{kinds.map((kind,index)=><option key={kind} value={index}>{kind}</option>)}
      </select></label>}
    </div>
    <div className="graph-columns">
      <div><div className="graph-buttons">
        <button className="control" aria-label="Увеличить" onClick={()=>adjust(1.25)}><Plus size={19} aria-hidden /></button>
        <button className="control" aria-label="Уменьшить" onClick={()=>adjust(.8)}><Minus size={19} aria-hidden /></button>
        <button className="control" aria-label="Сбросить масштаб" onClick={()=>adjust(0)}><RotateCcw size={17} aria-hidden /></button>
      </div>
      <svg ref={svg} viewBox="0 0 700 420" className="graph-canvas" aria-hidden="true">
        <g ref={viewport}>
          {edges.map(([source,target,kind],index)=>{
            const a=layout.get(source)!;const b=layout.get(target)!;
            return <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colors[kind]} strokeWidth={source===selected || target===selected ? 2.5 : 1} opacity={source===selected || target===selected ? 1 : .5}/>;
          })}
          {network.nodes.map(({id,label})=>{
            const point=layout.get(id)!;
            return <g key={id} onClick={()=>setSelected(id)} style={{cursor:'pointer'}}>
              <circle cx={point.x} cy={point.y} r="18" fill="transparent"/>
              <circle cx={point.x} cy={point.y} r={selected===id ? 10 : 7} fill={selected===id ? '#142538' : '#94764c'} stroke="#f3eddf" strokeWidth="2"/>
              <text x={point.x} y={point.y+23} textAnchor="middle" fontFamily="Golos Text, sans-serif" fontSize="12" fill="#262820" style={{paintOrder:'stroke',stroke:'#e8deca',strokeWidth:3}}>{label.split(' ').slice(-1)[0]}</text>
              <title>{label}</title>
            </g>;
          })}
        </g>
      </svg></div>
      <div className="graph-info">
        <label className="field">Выбрать узел<select value={selected} onChange={(event)=>setSelected(event.target.value)}>
          {network.nodes.map((node)=><option key={node.id} value={node.id}>{node.label}</option>)}
        </select></label>
        <div aria-live="polite"><h2>{active.label}</h2><Link className="text-link" href={active.href}>Открыть статью</Link>
          {adjacency.length>0 ? <ul className="plain-links">{adjacency.map(([source,target,kind,detail],index)=>{
            const paired=network.nodes.find((node)=>node.id===(source===selected?target:source))!;
            return <li key={index}><Link href={paired.href}><span>{paired.label}<small>{kinds[kind]} · {detail}</small></span></Link></li>;
          })}</ul> : <p>В этом режиме связи не показаны. Выберите другой узел, измените фильтр или отметьте прочитанные главы.</p>}
        </div>
      </div>
    </div>
  </>;
}

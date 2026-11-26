'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';

const plans = [
  { year:'1868', title:'План Мусницкого, 1868', width:2700, height:2211 },
  { year:'1871', title:'План Санкт-Петербурга, 1871', width:2700, height:1932 },
  { year:'1834', title:'Английский план Петербурга, 1834', width:2700, height:2269 },
] as const;

export default function HistoricPlans() {
  const [selected,setSelected] = useState(0);
  const [error,setError] = useState(false);
  const element = useRef<HTMLDivElement>(null);
  const plan = plans[selected];
  const id = 'petersburg-plan-'+plan.year;

  useEffect(()=>{
    let disposed = false;
    let map: LeafletMap | undefined;
    void import('leaflet').then((L)=>{
      if (disposed || !element.current) return;
      const bounds = L.latLngBounds([0,0],[plan.height,plan.width]);
      map = L.map(element.current, { crs:L.CRS.Simple, minZoom:-4, maxZoom:1, zoomSnap:.25, scrollWheelZoom:false, attributionControl:false, zoomControl:false, maxBounds:bounds.pad(.2) });
      L.control.zoom({ zoomInTitle:'Увеличить масштаб', zoomOutTitle:'Уменьшить масштаб' }).addTo(map);
      L.imageOverlay('/images/'+id+'.webp',bounds,{ alt:plan.title })
        .on('error',()=>{ if (!disposed) setError(true); }).addTo(map);
      map.fitBounds(bounds,{animate:false});
    }).catch(()=>{ if (!disposed) setError(true); });
    return ()=>{ disposed=true;map?.remove(); };
  },[id,plan]);

  return <section className="historic-plans">
    <h2>Петербург на исторических планах</h2>
    <p>Карты трёх десятилетий показывают очертания островов, улиц и набережных. Адресные метки остаются на современной карте выше.</p>
    <div className="list-filter mt-3"><label>Издание карты<select value={selected} onChange={(event)=>{setSelected(Number(event.target.value));setError(false);}}>
      {plans.map((item,index)=><option key={item.year} value={index}>{item.title}</option>)}
    </select></label></div>
    <div ref={element} className="map-box historical-map" aria-label={plan.title} />
    {error && <p className="notice" role="status">План не загрузился. Откройте репродукцию в карточке архива.</p>}
    <Link className="text-link" href={'/archive/'+id}>Карточка плана и источник</Link>
  </section>;
}

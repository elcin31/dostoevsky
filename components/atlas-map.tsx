'use client';

import Link from 'next/link';
import type { Map as LeafletMap, CircleMarker } from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { places } from '@/content/history';
import HistoricPlans from './historic-plans';

const localIds = new Set(['petersburg','castle','fortress','semyonovsky','kuznechny','sennaya','rask-house','k-market','lavra','trinity']);

export default function AtlasMap({ initialPlace, initialCity }: { initialPlace?: string; initialCity?: boolean }) {
  const [city,setCity] = useState(initialCity ?? false);
  const [selected,setSelected] = useState(places.some(([id])=>id===initialPlace) ? initialPlace! : initialCity ? 'kuznechny' : 'moscow');
  const [message,setMessage] = useState('');
  const surface = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markers = useRef<Record<string, CircleMarker>>({});
  const place = places.find(([id])=>id === selected)!;
  const visible = places.filter(([id])=>city ? localIds.has(id) : !localIds.has(id) || id === 'petersburg');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    let map: LeafletMap | undefined;
    void import('leaflet').then(async (L) => {
      if (cancelled || !surface.current) return;
      map = L.map(surface.current,{scrollWheelZoom:false,zoomSnap:.5, attributionControl:true, zoomControl:false});
      mapRef.current = map;
      L.control.zoom({ zoomInTitle:'Увеличить масштаб', zoomOutTitle:'Уменьшить масштаб' }).addTo(map);
      map.attributionControl.setPrefix(false);
      if (city) {
        map.setView([59.933,30.338],12.5);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{ attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).on('tileerror',()=>{if(!cancelled) setMessage('Подложка города временно недоступна. Адреса можно выбрать в списке.');}).addTo(map);
      } else {
        map.setView([55,42],3);
        map.attributionControl.addAttribution('Natural Earth · общественное достояние');
      }
      const displayed = places.filter(([id])=>city ? localIds.has(id) : !localIds.has(id) || id === 'petersburg');
      for (const [id,title,lat,lon] of displayed) {
        const marker = L.circleMarker([lat,lon],{radius:7,color:'#f3eddf',weight:2,fillColor:'#94764c',fillOpacity:1})
          .bindTooltip(title).on('click',()=>setSelected(id)).addTo(map);
        markers.current[id]=marker;
      }
      if (!city) {
        try {
          const response = await fetch('/images/land.geojson',{signal:controller.signal});
          if (!response.ok) throw new Error();
          const data = await response.json();
          if (!cancelled) L.geoJSON(data,{interactive:false,style:{fillColor:'#f1e8d3',color:'#b0a182',weight:.8,fillOpacity:1}}).addTo(map).bringToBack();
        } catch {
          if (!cancelled) setMessage('Подложка недоступна. Исторические точки остаются на карте.');
        }
      }
    }).catch(()=>{ if (!cancelled) setMessage('Карта не загрузилась. Выберите место в списке.'); });
    return ()=>{ cancelled=true;controller.abort();map?.remove();mapRef.current=null;markers.current={}; };
  },[city]);

  useEffect(() => {
    for (const [id,marker] of Object.entries(markers.current)) {
      marker.setStyle({fillColor:id===selected ? '#142538' : '#94764c'});
      if (id===selected) marker.bringToFront();
    }
  },[selected]);

  function choose(id:string) {
    setSelected(id);
    const point = places.find((item)=>item[0]===id);
    if (point && mapRef.current) mapRef.current.panTo([point[2],point[3]],{animate:false});
    const location = new URL(window.location.href);
    location.searchParams.set('place',id);
    window.history.replaceState(null,'',location);
  }
  function changeArea(value:boolean) {
    setMessage('');
    setCity(value);
    setSelected(value ? 'kuznechny' : 'moscow');
    const location = new URL(window.location.href);
    location.searchParams.delete('place');
    if (value) location.searchParams.set('city','petersburg');
    else location.searchParams.delete('city');
    window.history.replaceState(null,'',location);
  }
  return <>
    <div className="page-actions mb-4"><button type="button" className="control" aria-pressed={!city} onClick={()=>changeArea(false)}>Россия и Европа</button>
      <button type="button" className="control" aria-pressed={city} onClick={()=>changeArea(true)}>Петербург Достоевского</button></div>
    <div className="map-columns">
      <div><div ref={surface} className="map-box" aria-label={city ? 'Карта Петербурга' : 'Карта путешествий'} /><p className="meta mt-1" role="status">{message}</p></div>
      <div className="map-info">
        <label className="field">Место<select value={selected} onChange={(event)=>choose(event.target.value)}>{visible.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>
        <div aria-live="polite"><p className="meta">{place[4]} · {place[5]}</p><h2>{place[1]}</h2><p>{place[6]}</p></div>
        <div className="page-actions"><Link className="control" href={'/atlas/'+selected}>Об этом месте</Link><Link className="text-link" href={'/biography/'+place[7]}>Биографический очерк</Link></div>
      </div>
    </div>
    {city && <HistoricPlans />}
  </>;
}

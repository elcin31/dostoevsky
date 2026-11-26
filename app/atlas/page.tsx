import 'leaflet/dist/leaflet.css';
import PageIntro from '@/components/page-intro';
import AtlasMap from '@/components/atlas-map';
import { sections } from '@/lib/catalogue';

export const metadata = { title:'Исторический атлас' };
const petersburgPlaces = ['castle','fortress','semyonovsky','kuznechny','sennaya','rask-house','k-market','lavra','trinity'];
export default async function Atlas({searchParams}: { searchParams: Promise<{city?:string;place?:string}> }) {
  const {city,place} = await searchParams;
  return <><PageIntro title={sections.atlas[0]} description={sections.atlas[1]} />
    <div className="shell page-body"><AtlasMap initialPlace={place} initialCity={city==='petersburg' || petersburgPlaces.includes(place ?? '')} /></div></>;
}

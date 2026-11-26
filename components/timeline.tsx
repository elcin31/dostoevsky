'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { milestones } from '@/content/history';

export default function Timeline() {
  const [index, setIndex] = useState(0);
  const [year, title, description, slug] = milestones[index];
  return <>
    <div className="timeline-scale" aria-label="Выберите год">
      {milestones.map(([itemYear], position) => <button type="button" key={itemYear} aria-pressed={index === position} onClick={() => setIndex(position)}>{itemYear}</button>)}
    </div>
    <div className="timeline-story" aria-live="polite">
      <span className="story-year">{year}</span>
      <div><h3>{title}</h3><p>{description}</p></div>
      <Link className="text-link" href={'/biography/' + slug}>Читать очерк <ArrowUpRight size={17} aria-hidden /></Link>
    </div>
  </>;
}

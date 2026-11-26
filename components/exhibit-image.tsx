import Image from 'next/image';
import Link from 'next/link';
import archivalImages from '@/content/archive-images.json';

export const archiveImages: Record<string, { title: string; source: string }> = {
  ...Object.fromEntries(archivalImages.map((asset) => [asset.id, { title: [asset.kind,asset.date,asset.license].filter(Boolean).join(' · '), source:asset.source }])),

  perov: { title: 'Василий Перов. Портрет Ф. М. Достоевского, 1872. Третьяковская галерея. Общественное достояние.', source: 'https://commons.wikimedia.org/wiki/File:Dostoevsky_1872.jpg' },
  shapiro: { title: 'Константин Шапиро. Ф. М. Достоевский, 1879. Общественное достояние.', source: 'https://commons.wikimedia.org/wiki/File:Dostoevsky.jpg' },
};

export default function ExhibitImage({ image, alt, sizes = '(max-width: 700px) 100vw, 55vw', className = '' }: { image: string; alt: string; sizes?: string; className?: string }) {
  const credit = archiveImages[image];
  return <figure className={'exhibit-image ' + (credit ? ' archival-image ' : '') + className}>
    <div className="image-frame"><Image src={'/images/' + image + '.webp'} alt={alt} fill sizes={sizes} /></div>
    <figcaption>{credit ? <Link href={credit.source}>{credit.title}</Link> : 'Художественная реконструкция · ImageGen'}</figcaption>
  </figure>;
}

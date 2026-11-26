import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Compass, Feather, GitFork } from 'lucide-react';
import Timeline from '@/components/timeline';
import ExhibitImage, { archiveImages } from '@/components/exhibit-image';
import { works } from '@/content/works';
import { characters } from '@/content/characters';
import { ideas } from '@/content/ideas';
import { exhibitions } from '@/content/history';

const galleries = [
  { key: 'works', title: 'Произведения', copy: 'Романы, повести, рассказы и публицистика.', icon: BookOpen },
  { key: 'characters', title: 'Персонажи', copy: 'Голоса, поступки и связи между героями.', icon: GitFork },
  { key: 'philosophy', title: 'Философия', copy: 'Свобода, вера, вина и пределы разумного.', icon: Feather },
  { key: 'atlas', title: 'Исторический атлас', copy: 'От Дарового и Омска до Петербурга и Флоренции.', icon: Compass },
];

export default function Home() {
  const featured = ['crime','idiot','karamazov'].map((id) => works.find((work) => work[0] === id)!);
  return <>
    <section className="hero">
      <div className="hero-art">
        <Image src="/images/perov.webp" fill sizes="(max-width: 700px) 100vw, 55vw" alt="Фёдор Достоевский на портрете работы Василия Перова, 1872 год" preload />
      </div>
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="hero-date"><span /> 1821 — 1881</p>
          <h1>DOSTOEVSKY</h1>
          <p className="hero-subtitle">Анатомия человеческой души</p>
          <p className="hero-intro">Цифровой литературно-философский музей. Жизнь, книги и вопросы Достоевского о свободе, вере и цене человеческого выбора.</p>
          <div className="hero-actions">
            <Link className="button button-bronze" href="/biography">Войти в музей <ArrowRight size={18} aria-hidden /></Link>
            <Link className="button button-outline" href="/library"><BookOpen size={17} aria-hidden /> Библиотека</Link>
          </div>
        </div>
        <div className="hero-end">
          <a href="#chronicle" className="hero-scroll"><ArrowDown size={16} aria-hidden /> Хронология</a>
          <a href={archiveImages.perov.source} className="hero-credit">В. Г. Перов · Портрет Ф. М. Достоевского, 1872</a>
        </div>
      </div>
    </section>
    <section className="shell section chronicle" id="chronicle">
      <div className="section-heading"><h2>Жизнь в датах</h2><Link href="/timeline" className="text-link">Вся хронология <ArrowUpRight size={17} aria-hidden /></Link></div>
      <Timeline />
    </section>
    <section className="museum-rooms"><div className="shell section">
      <div className="section-heading"><h2>Залы музея</h2></div>
      <div className="rooms-grid">{galleries.map(({ key, title, copy, icon: Icon }) => <Link href={'/' + key} className="room" key={key}>
        <Icon size={24} strokeWidth={1.4} aria-hidden /><h3>{title}</h3><p>{copy}</p><ArrowUpRight className="room-arrow" size={17} aria-hidden />
      </Link>)}</div>
    </div></section>
    <section className="shell section">
      <div className="section-heading"><h2>Главные произведения</h2><Link href="/works" className="text-link">Весь каталог <ArrowUpRight size={17} aria-hidden /></Link></div>
      <div className="work-grid">{featured.map(([id,title,year,,,,,art]) => <article key={id}>
        <Link href={'/works/'+id}><ExhibitImage image={art!} alt={'Сцена по мотивам «'+title+'»'} sizes="(max-width: 680px) 100vw, 33vw" /><p className="meta">{year}</p><h3>{title}</h3></Link>
      </article>)}</div>
    </section>
    <section className="quote-band"><div className="shell quote-inner">
      <blockquote>«Была чудная ночь, такая ночь, которая разве только и может быть тогда, когда мы молоды, любезный читатель.»</blockquote>
      <Link href="/library/white-nights" className="text-link">Мечтатель · «Белые ночи», ночь первая <ArrowUpRight size={17} aria-hidden /></Link>
    </div></section>
    <section className="shell section paired-sections">
      <div><h2>Лица и голоса</h2><div className="plain-links">{['raskolnikov','sonya','ivan','myshkin'].map((id) => {
        const [,name,work] = characters.find((character) => character[0] === id)!;
        return <Link href={'/characters/'+id} key={id}><span>{name}<small>{works.find((item)=>item[0]===work)?.[1]}</small></span><ArrowUpRight size={17} aria-hidden /></Link>;
      })}</div><Link className="text-link" href="/relationships">Открыть граф героев <ArrowRight size={17} aria-hidden /></Link></div>
      <div><h2>Вопросы, которые остаются</h2><div className="plain-links">{['freedom','evil','faith','guilt'].map((id) => {
        const [,title,question] = ideas.find((idea)=>idea[0]===id)!;
        return <Link href={'/philosophy/'+id} key={id}><span>{title}<small>{question}</small></span><ArrowUpRight size={17} aria-hidden /></Link>;
      })}</div><Link className="text-link" href="/philosophy">Философский атлас <ArrowRight size={17} aria-hidden /></Link></div>
    </section>
    <section className="shell section feature">
      <ExhibitImage image="petersburg" alt="Канал Петербурга в сумерках, художественная реконструкция" />
      <div><h2>Петербург Достоевского</h2><p>От Михайловского замка до последней квартиры в Кузнечном переулке. На карте отмечены подтверждённые адреса, места действия и предполагаемые прототипы.</p>
      <Link className="button button-ink" href="/atlas?city=petersburg">Открыть карту <ArrowUpRight size={17} aria-hidden /></Link></div>
    </section>
    <section className="shell section paired-sections">
      <div><h2>С чего начать читать</h2><p className="lede">Начните с четырёх ночей у петербургского канала. Затем сравните разговор двух героев с голосом Подпольного и перейдите к большому роману.</p>
      <div className="plain-links">{[['white-nights','Белые ночи'],['underground','Записки из подполья'],['crime','Преступление и наказание']].map(([id,title]) => <Link href={'/library/'+id} key={id}>{title}<ArrowUpRight size={17} aria-hidden /></Link>)}</div></div>
      <div><h2>Тематические выставки</h2><div className="plain-links">{exhibitions.slice(0,4).map(([id,title,subtitle]) => <Link href={'/exhibitions/'+id} key={id}><span>{title}<small>{subtitle}</small></span><ArrowUpRight size={17} aria-hidden /></Link>)}</div><Link className="text-link" href="/exhibitions">Все выставки <ArrowRight size={17} aria-hidden /></Link></div>
    </section>
  </>;
}

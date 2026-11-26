'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';

const links = [
  ['/biography', 'Биография'], ['/works', 'Произведения'], ['/characters', 'Персонажи'],
  ['/philosophy', 'Философия'], ['/atlas', 'Атлас'], ['/archive', 'Архив'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return <header className="site-header">
    <div className="shell masthead">
      <Link className="wordmark" href="/" onClick={() => setOpen(false)}>DOSTOEVSKY<span>Цифровой музей</span></Link>
      <nav id="primary-nav" aria-label="Основная навигация" data-open={open}>
        {links.map(([href, text]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}>{text}</Link>)}
      </nav>
      <div className="head-actions">
        <Link href="/search" aria-label="Поиск" onClick={() => setOpen(false)}><Search size={19} aria-hidden /></Link>
        <Link href="/reader" aria-label="Кабинет читателя" onClick={() => setOpen(false)}><Bookmark size={19} aria-hidden /></Link>
        <button type="button" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} className="menu-button" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen(!open)}>{open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}</button>
      </div>
    </div>
  </header>;
}

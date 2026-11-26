import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/header';
import '@fontsource/cormorant-garamond/cyrillic-500.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/cyrillic-500-italic.css';
import '@fontsource/golos-text/cyrillic-400.css';
import '@fontsource/golos-text/latin-400.css';
import '@fontsource/literata/cyrillic-400.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'DOSTOEVSKY — Анатомия человеческой души', template: '%s · DOSTOEVSKY' },
  description: 'Цифровой музей Фёдора Достоевского. Жизнь и произведения, герои и философские вопросы, архив и библиотека.',
  openGraph: { type: 'website', locale: 'ru_RU', siteName: 'DOSTOEVSKY' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>
    <a className="skip" href="#main">Перейти к содержанию</a>
    <Header />
    <main id="main">{children}</main>
    <footer className="site-footer"><div className="shell footer-grid">
      <div><Link href="/" className="wordmark">DOSTOEVSKY</Link><p>Анатомия человеческой души</p></div>
      <nav aria-label="Разделы музея"><Link href="/library">Библиотека</Link><Link href="/exhibitions">Выставки</Link><Link href="/timeline">Хронология</Link><Link href="/quotes">Цитаты</Link><Link href="/archive">Источники</Link></nav>
      <p className="footer-note">Цифровой литературно-философский музей<br />Фёдор Михайлович Достоевский · 1821–1881</p>
    </div></footer>
  </body></html>;
}

import Link from 'next/link';
export default function NotFound() {
  return <div className="shell section page-intro"><h1>Страница не найдена</h1><p>Проверьте адрес или воспользуйтесь поиском по музею.</p><Link className="button button-ink" href="/search">Поиск по музею</Link></div>;
}

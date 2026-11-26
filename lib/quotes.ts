import entries from '@/content/quotes.json';
import { works } from '@/content/works';

export const quotes = entries.map((entry) => ({
  ...entry,
  workTitle: works.find(([id]) => id === entry.work)?.[1] ?? entry.work,
  href: '/quotes/'+entry.id,
}));
export type Quotation = (typeof quotes)[number];

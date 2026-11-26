const revealingAfter: Record<string,number> = {
  'white-nights': 4, crime: 7, idiot: 16, demons: 24, karamazov: 30, 'poor-folk': 40,
  double: 7, underground: 16, gambler: 9, humiliated: 15, 'dead-house': 20,
  adolescent: 22, dream: 3, gentle: 7,
};

export function quotationReveals(work: string, chapter: number) {
  return chapter > (revealingAfter[work] ?? 0);
}

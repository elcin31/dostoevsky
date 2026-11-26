export const editionIds: string[] = [
  'white-nights','crime','idiot','demons','karamazov','poor-folk','double','underground',
  'gambler','humiliated','dead-house','adolescent','dream','gentle','mujik','christ-boy','tree',
  'netochka','stepanchikovo','eternal','winter','nasty',
];

export type Chapter = { title: string; source: string; paragraphs: { id: string; text: string }[] };

const boundaries: Record<string, number[]> = {
  crime: [1,8,15,21,27,32,40],
  idiot: [1,17,29,39],
  underground: [1,12],
  gentle: [2,8],
  'dead-house': [2,13],
  karamazov: [2,24,48,69],
};

export function chapterLabel(work: string, chapter: Chapter, position: number) {
  const segment = boundaries[work]?.findLastIndex((start) => position + 1 >= start);
  if (work === 'karamazov' && position >= 99) return 'Эпилог · ' + chapter.title;
  if (work === 'crime' && segment === 6) return 'Эпилог · ' + chapter.title;
  if (work === 'poor-folk') return chapter.title === 'Текст произведения' ? 'Письмо или фрагмент ' + (position + 1) : chapter.title;
  return (segment === undefined || segment < 0 ? '' : 'Часть ' + (segment + 1) + ' · ') + (chapter.title || 'Эпиграф');
}

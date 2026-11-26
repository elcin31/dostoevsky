import { biography } from '@/content/biography';
import { works, workSource } from '@/content/works';
import { characters } from '@/content/characters';
import { ideas, comparisons, comparisonsSource, bakhtin } from '@/content/ideas';
import { exhibitions, places, museum, historySource } from '@/content/history';
import letters from '@/content/letters.json';
import archivalImages from '@/content/archive-images.json';
import { readingGuides } from '@/content/reading-guides';
import { characterTurns } from '@/content/character-turns';

export type SearchItem = { href: string; title: string; description: string; group: string; meta?: string; keywords?: string };
type Section = { title: string; text: string; after?: number };
export type Entry = SearchItem & {
  id: string;
  sections: Section[];
  sources: [string, string][];
  work?: string;
  image?: string;
  related?: SearchItem[];
};
export const sections = {
  biography: ['Биография', 'Пятнадцать периодов жизни. Письма, маршруты и книги возвращают каждой дате её обстоятельства.'],
  works: ['Произведения', 'Романы, повести, рассказы и публицистика. От первого письма Девушкина до последней журнальной книжки.'],
  characters: ['Персонажи', 'Люди Достоевского. Их поступки меняют значение в зависимости от того, кто их видел и кто о них рассказал.'],
  philosophy: ['Философский атлас', 'Свобода, совесть, страдание и вера. Вопросы, которые звучат по-разному в устах каждого героя.'],
  thinkers: ['Достоевский и мировая философия', 'История чтения, документированные отклики и тематические параллели.'],
  exhibits: ['Тематические выставки', 'Маршруты по городу, книгам и архиву Достоевского.'],
  archive: ['Архив', 'Письма, фотографии и изображения с указанием цифрового издания или владельца оригинала.'],
  atlas: ['Исторический атлас', 'Места жизни писателя, исторические адреса и литературный Петербург.'],
} as const;

function workItem(id: string): SearchItem {
  const work = works.find((item) => item[0] === id)!;
  return { href: '/works/' + id, title: work[1], description: work[5], group: 'Произведения', meta: work[2] };
}
const frankSource: [string, string] = ['Джозеф Франк. Dostoevsky: A Writer in His Time', comparisonsSource];
const bakhtinSource: [string, string] = ['Михаил Бахтин. Проблемы поэтики Достоевского', bakhtin];

const chapterNotes: Record<string, Section[]> = {
  crime: [
    { title: 'Часть первая. Сенная и пробный визит', text: 'Первый маршрут проходит через лестницу, залог и летнюю улицу. Подсчёт шагов перед первым визитом выдаёт связь между отвлечённым замыслом и телесным движением. Вторая глава помещает рядом с этим расчётом исповедь Мармеладова.' },
    { title: 'Часть третья, глава V. Теория в чужой речи', text: 'Следователь излагает статью Раскольникова и предлагает собеседнику поправить формулировку. Объяснение идеи превращается в вопрос о том, к какой категории причисляет себя сам автор статьи.', after: 19 },
    { title: 'Часть четвёртая, глава IV. Лазарь', text: 'Рассказ о Лазаре звучит из книги, принадлежавшей Лизавете. В сцене меняется распределение голосов: Соня читает, Раскольников слушает, а евангельский рассказ допускает прочтение, которого герой пока не может назвать своим.', after: 23 },
    { title: 'Эпилог. Рассказ о начале', text: 'Повествователь переносит действие в Сибирь. Судебное признание уже состоялось, а возможность внутренней перемены остаётся отдельным событием. Концовка относит полное развитие этой перемены к другой истории.', after: 41 },
  ],
  karamazov: [
    { title: 'Книги первая и вторая. Семейство и монастырь', text: 'Первый рассказчик распределяет сведения между биографиями братьев. Собрание в монастыре проверяет эти сведения через поведение семьи перед посторонними. Различие между рассказом о человеке и его появлением перед читателем становится частью композиции.' },
    { title: 'Книга пятая. Бунт и поэма', text: 'Иван перечисляет случаи, в которых нельзя возложить вину на жертву. Затем его поэма меняет жанр беседы: аргумент о свободе становится речью вымышленного узника своей идеи.', after: 36 },
    { title: 'Книга шестая. Слово Зосимы', text: 'Житийный материал соединяет чужие воспоминания и наставления старца. Алёша сохраняет память о словах наставника, а роман проверяет их последствия в событиях за пределами монастыря.', after: 45 },
  ],
  idiot: [
    { title: 'Часть первая. Поезд как пролог', text: 'Первые минуты знакомства дают герою место между двумя рассказами, о болезни и о наследстве. Рогожин первым произносит имя Настасьи Филипповны. До появления самой героини читатель несколько раз слышит её историю от других людей.' },
    { title: 'Часть вторая. Картина в доме Рогожина', text: 'Копия Гольбейна даёт двум собеседникам повод говорить о вере. Позднее описание картины возвращается в объяснении Ипполита, и один предмет связывает две несхожие реакции на телесную смерть.', after: 17 },
  ],
  underground: [
    { title: 'Подполье. Кому адресован монолог', text: 'Самообвинение начинает текст как провокация. Незримые «господа» нужны рассказчику, чтобы перебивать себя и оспаривать выводы до того, как их сформулирует читатель.' },
    { title: 'По поводу мокрого снега', text: 'Из настоящего речи герой возвращается к бывшим одноклассникам и Лизе. Он хочет выйти из навязанной ему роли, но ещё не умеет представить свободу собеседника как независимую от своего унижения.', after: 11 },
  ],
  'white-nights': [
    { title: 'Первая ночь. Знакомый город и незнакомка', text: 'До встречи с Настенькой герой рассказывает о знакомстве с домами и о бегстве петербуржцев на дачи. Городская одиночность получает форму близости к вещам, и только потом в неё входит другой человек.' },
    { title: 'Вторая ночь. Обмен историями', text: 'Как только мечтатель перестаёт описывать один лишь собственный опыт, условием встречи становится внимание к срокам и обстоятельствам чужого ожидания.', after: 2 },
  ],
};

const illustratedWorks = new Set([
  'poor-folk','double','white-nights','netochka','gambler','demons','adolescent','gentle',
  'dream','diary','stepanchikovo','humiliated',
]);
const illustratedCharacters = new Set(['dunya','porfiry','nastasya','rogozhin','grushenka','zosima','makar','varvara']);
const illustratedPlaces = new Set(['petersburg','geneva','florence','dresden','russa']);

const workEntries: Entry[] = works.map(([id, title, year, kind, locator, intro, analysis, image]) => ({
  ...workItem(id), id, meta: year + ' · ' + kind, image: image ?? (illustratedWorks.has(id) ? id : id === 'dead-house' ? 'stockade' : id === 'underground' ? 'underground' : undefined), work: id,
  sections: [{ title: 'История и композиция', text: analysis }, ...(chapterNotes[id] ?? []), ...(readingGuides[id] ?? [])],
  sources: [['Первичный текст. Русская виртуальная библиотека', workSource(locator)], frankSource],
  related: [
    ...characters.filter((character) => character[2] === id).slice(0,5).map(([key, name, , role]) =>
      ({ title: name, href: '/characters/' + key, description: role, group: 'Персонажи' })),
    ...ideas.filter((idea) => idea[5] === id).map(([key, name, question]) =>
      ({ title: name, href: '/philosophy/' + key, description: question, group: 'Философия' })),
  ],
}));

const archive = letters.map((letter) => ({
  id: letter.id, title: letter.title, description: letter.description, group: 'Архив', meta: letter.meta,
  href: '/archive/' + letter.id, sections: [{ title: 'Публикация', text: 'Текст письма опубликован в пятнадцатом томе академического Собрания сочинений Достоевского. Датировка приведена по заголовку цифрового издания. По ссылке открываются текст и навигация к редакционным примечаниям.' }],
  sources: [['Письмо в академическом издании', letter.source], ['Письма. Оглавление тома', 'https://rvb.ru/dostoevski/tocvol15.htm']] as [string, string][],
  related: 'related' in letter && typeof letter.related === 'string' ? [{
    href: letter.related,
    title: letter.related.startsWith('/works/') ? workItem(letter.related.split('/').at(-1)!).title :
      biography.find(([id])=>letter.related.endsWith('/'+id))?.[1] ?? 'Биографический очерк',
    group: 'Связанный материал', description: '',
  }] : [],

}));

const images: Entry[] = [
 { id: 'perov', title: 'Портрет работы Василия Перова', description: 'Перов изобразил Достоевского сидящим в кресле. Сцепленные кисти и направленный в сторону взгляд задают сдержанный рисунок фигуры.', href: '/archive/perov', group: 'Архив', meta: '1872 · Живопись', image: 'perov', sections: [], sources: [['Цифровая репродукция', 'https://commons.wikimedia.org/wiki/File:Dostoevsky_1872.jpg']] },
 { id: 'shapiro', title: 'Фотопортрет Константина Шапиро', description: 'Портрет относится к годам работы над «Братьями Карамазовыми». Шапиро снимал писателей и людей театра в петербургской студии.', href: '/archive/shapiro', group: 'Архив', meta: '1879 · Фотография', image: 'shapiro', sections: [], sources: [['Фотография на Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Dostoevsky.jpg']] },
];

export const catalogue: Record<keyof typeof sections, Entry[]> = {
  works: workEntries,
  biography: biography.map(([id, title, year, intro, context, work]) => ({
    id, title, description: intro, href: '/biography/' + id, meta: year, group: 'Биография',
    image: id === 'late' || id === 'legacy' ? 'shapiro' : id === 'prison' ? 'stockade' : undefined,
    sections: [{ title: 'Исторический контекст', text: context }],
    sources: [['Биография писателя. Русская виртуальная библиотека', historySource], ['Мемориальная квартира. Музей Достоевского', museum], frankSource],
    related: [workItem(work)],
  })),
  characters: characters.map(([id, name, work, role, text, image]) => ({
    id, title: name, description: role, href: '/characters/' + id, meta: workItem(work).title, group: 'Персонажи', image: image ?? (illustratedCharacters.has(id) ? id : undefined), work,
    sections: [{ title: 'Характер и роль', text }, ...(characterTurns[id] ? [characterTurns[id]] : [])],
    sources: workEntries.find((item) => item.id === work)!.sources.slice(0,1),
    related: [workItem(work)],
  })),
  philosophy: ideas.map(([id,title,question,analysis,readings,work]) => ({
    id, title, description: question, href: '/philosophy/' + id, group: 'Философия', meta: workItem(work).title, work,
    sections: [{ title: 'Как устроена сцена', text: analysis }, { title: 'Два прочтения', text: readings }],
    sources: [...workEntries.find((item) => item.id === work)!.sources.slice(0,1), bakhtinSource, frankSource],
    related: [workItem(work)],
  })),
  thinkers: comparisons.map(([id,title,kind,intro,analysis,url]) => ({
    id, title, description: intro, href: '/thinkers/' + id, meta: kind, group: 'Философия',
    sections: [{ title: 'Сопоставление', text: analysis }],
    sources: [['Источник для сопоставления', url], bakhtinSource, frankSource],
  })),
  exhibits: exhibitions.map(([id,title,subtitle,image,intro,analysis,work,place]) => ({
    id,title,description: intro,href: '/exhibitions/' + id, group: 'Выставки', meta: subtitle, image,
    sections: [{ title: 'Маршрут чтения', text: analysis }],
    sources: [...workEntries.find((item) => item.id === work)!.sources.slice(0,1), frankSource],
    related: [workItem(work), { title: places.find((p)=>p[0]===place)![1], href: '/atlas/' + place, description: '', group: 'Атлас' }],
  })),
  archive: [...images, ...archivalImages.map((asset): Entry => ({
    id: asset.id, title: asset.title, description: asset.description,
    href: '/archive/' + asset.id, group: 'Архив', meta: [asset.kind,asset.date].filter(Boolean).join(' · '),
    image: asset.id, sections: [], sources: [['Оригинал цифровой копии и описание происхождения',asset.source]],
  })), ...archive],
  atlas: places.map(([id,title,,,date,kind,text,bio,work,source]) => ({
    id,title,description: text,href: '/atlas/' + id, group:'Атлас', meta: date + ' · ' + kind,
    sections: [], image: illustratedPlaces.has(id) ? id : id === 'fortress' ? 'alekseyev' : undefined,
    sources: [['Биографический источник', source ?? historySource], frankSource,
      ...(id === 'sennaya' ? [['Бенжамен Патерсен. Вид Сенной площади','https://commons.wikimedia.org/wiki/File:View_of_the_Sennaya_Square_in_Petersburg.jpg'] as [string,string]] : []),
    ],
    related: [{ title: biography.find((item)=>item[0]===bio)![1], href: '/biography/' + bio, description: '', group: 'Биография' }, ...(work ? [workItem(work)] : [])],
  })),
};

export function searchEntries(): SearchItem[] {
  return Object.values(catalogue).flat().map(({ href, title, description, group, meta }) => ({ href,title,description,group,meta }));
}

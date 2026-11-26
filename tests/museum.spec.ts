import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('главная выдерживает все заданные размеры экрана', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const title = page.getByRole('heading', { level: 1, name: 'DOSTOEVSKY' });
    await expect(title).toBeVisible();
    await expect(page.getByRole('img', { name: /портрете работы Василия Перова/ })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await title.evaluate((element) => {
      const text = new Range();
      text.selectNodeContents(element);
      return text.getBoundingClientRect().right;
    })).toBeLessThanOrEqual(width + 1);
  }
  expect(errors).toEqual([]);
});

test('клавиатура, меню и шкала главной', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Перейти к содержанию'})).toBeFocused();
  await page.getByRole('button',{name:'Открыть меню'}).click();
  await expect(page.getByRole('navigation',{name:'Основная навигация'}).getByRole('link',{name:'Архив'})).toBeVisible();
  await page.getByRole('button',{name:'Закрыть меню'}).click();
  await page.getByRole('button',{name:'1849'}).click();
  await expect(page.getByRole('heading',{name:'Арест и приговор'})).toBeVisible();
  await page.getByRole('link',{name:'Читать очерк'}).click();
  await expect(page.getByRole('heading',{name:'Арест и Семёновский плац',level:1})).toBeVisible();
});

test('поиск, статья, избранное и читалка', async ({page})=>{
  await page.goto('/search');
  await page.getByRole('searchbox',{name:'Поиск'}).fill('Белые ночи');
  await page.getByRole('link',{name:/Белые ночи У канала/}).click();
  await expect(page.getByRole('heading',{name:'Белые ночи',level:1})).toBeVisible();
  await page.getByRole('button',{name:'Избранное'}).click();
  await page.getByRole('link',{name:'Читать оригинал'}).click();
  await page.getByLabel('Оглавление').selectOption({label:'Ночь первая'});
  await expect(page.getByText(/Была чудная ночь/)).toBeVisible();
  await page.getByRole('button',{name:'Настройки'}).click();
  await page.getByLabel('Тема').selectOption('dark');
  await expect(page.locator('.reader-surface')).toHaveAttribute('data-theme','dark');
  await page.getByRole('button',{name:'Закладка'}).click();
  await page.getByRole('button',{name:'Заметка'}).click();
  await page.getByRole('textbox',{name:'Заметка'}).fill('Первая встреча у канала');
  await page.getByRole('button',{name:'Сохранить'}).click();
  await page.getByRole('link',{name:'Кабинет читателя'}).click();
  await expect(page.getByText(/Первая встреча у канала/)).toBeVisible();
  await expect(page.getByRole('link',{name:'Белые ночи',exact:true}).first()).toBeVisible();
  await page.getByRole('link',{name:/Белые ночи Раздел 2/}).first().click();
  await expect(page.getByRole('heading',{name:'Ночь первая'})).toBeVisible();
});

test('позднее событие открывается по прочитанной главе', async ({page})=>{
  await page.goto('/works/crime');
  await expect(page.getByRole('heading',{name:'Эпилог. Рассказ о начале'})).toHaveCount(0);
  await page.goto('/reader');
  await page.getByLabel('Произведение').selectOption('crime');
  await page.getByRole('button',{name:'Загрузить оглавление'}).click();
  await page.getByLabel('Прочитано до').selectOption('41');
  await page.goto('/works/crime');
  await expect(page.getByRole('heading',{name:'Эпилог. Рассказ о начале'})).toBeVisible();
});

test('карта, граф и архив открывают связанные материалы', async ({page})=>{
  await page.goto('/atlas');
  await expect(page.locator('.leaflet-overlay-pane svg')).toBeVisible();
  await page.getByLabel('Место').selectOption('omsk');
  await page.getByRole('link',{name:'Об этом месте'}).click();
  await expect(page.getByRole('heading',{name:'Омск',level:1})).toBeVisible();
  await page.goto('/relationships');
  await page.getByLabel('Произведение').selectOption({label:'Братья Карамазовы'});
  await page.getByLabel('Выбрать узел').selectOption('alyosha');
  await page.getByRole('button',{name:'Увеличить'}).click();
  await expect(page.locator('.graph-canvas>g')).toHaveAttribute('transform',/scale\(1\.25\)/);
  await page.getByRole('link',{name:'Открыть статью'}).click();
  await expect(page.getByRole('heading',{name:'Алёша Карамазов',level:1})).toBeVisible();
  await page.goto('/archive/perov');
  await expect(page.getByRole('heading',{name:'Портрет работы Василия Перова',level:1})).toBeVisible();
});

test('главная проходит автоматические проверки доступности', async ({page})=>{
  await page.goto('/');
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(result.violations.map(({id,nodes})=>({id,nodes:nodes.map(({target})=>target)}))).toEqual([]);
});

test('цитату можно найти, сохранить и скачать', async ({ page })=>{
  await page.goto('/quotes');
  await page.getByRole('searchbox',{name:'Поиск'}).fill('Была чудная ночь');
  const quote = page.locator('.quote-list article').first();
  await expect(quote.getByRole('blockquote')).toContainText('Была чудная ночь');
  await quote.getByRole('button',{ name:'Избранное' }).click();
  const download = page.waitForEvent('download');
  await quote.getByRole('button',{ name:'Скачать изображение' }).click();
  expect((await download).suggestedFilename()).toMatch(/^dostoevsky-quote-\d+\.png$/);
  await page.getByLabel('Подборка').selectOption('favorites');
  await expect(page.locator('.quote-list article')).toHaveCount(1);
});

test('пользовательские записи переносятся между браузерами', async ({ page, browser })=>{
  await page.goto('/reader');
  const downloading=page.waitForEvent('download');
  await page.getByRole('button',{name:'Экспортировать JSON'}).click();
  const downloadable=await downloading;
  const path=await downloadable.path();
  expect(path).toBeTruthy();
  const other=await browser.newPage();
  await other.goto(new URL('/reader',page.url()).href);
  await other.getByLabel('Импорт из файла').setInputFiles(path!);
  await other.getByRole('button',{name:'Импортировать',exact:true}).click();
  await expect(other.getByText('Данные объединены с сохранёнными ранее.')).toBeVisible();
  await other.close();
});

test('исторические планы Петербурга открываются и масштабируются', async ({page})=>{
  await page.goto('/atlas?city=petersburg');
  const plan=page.locator('.historical-map');
  await expect(plan.getByRole('img',{name:'План Мусницкого, 1868'})).toBeVisible();
  await plan.getByRole('button',{name:'Увеличить масштаб'}).click();
  await page.getByLabel('Издание карты').selectOption({label:'Английский план Петербурга, 1834'});
  await expect(plan.getByRole('img',{name:'Английский план Петербурга, 1834'})).toBeVisible();
  await page.getByRole('link',{name:'Карточка плана и источник'}).click();
  await expect(page.getByRole('heading',{level:1,name:'Английский план Петербурга, 1834'})).toBeVisible();
});

test('читалка возвращает к абзацу после прокрутки и обновления', async ({page})=>{
  await page.goto('/library/white-nights?chapter=2');
  const paragraph=page.locator('#reader-p12');
  await paragraph.scrollIntoViewIfNeeded();
  await paragraph.evaluate((node)=>node.scrollIntoView({block:'start',behavior:'instant'}));
  await expect.poll(async()=>page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('dostoevsky-reader-v1') ?? '{}');
    return state.progress?.['white-nights']?.paragraph;
  })).toMatch(/^p\d+$/);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('dostoevsky-reader-v1')!).progress['white-nights'].paragraph as string);
  await page.reload();
  await expect(page.locator('#reader-'+saved)).toBeInViewport();
});

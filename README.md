# DOSTOEVSKY — Анатомия человеческой души

Русскоязычный цифровой музей Фёдора Достоевского. В каталоге есть биографические очерки, произведения, персонажи, философские темы, исторические места, цитаты, выставки и архивные документы.

[Открыть музей на Vercel](https://dostoevsky-flame.vercel.app/)

## Запуск

Требуется Node.js 24.

```bash
npm ci
npm run dev
```

## Проверка

```bash
npm run build
npx playwright install chromium
npm test
```

Если Chromium уже установлен, укажите путь через `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Читалка хранит прогресс и заметки в LocalStorage и поддерживает перенос данных в JSON.

Описания и привязки источников лежат в `content/`. Авторские тексты читалки хранятся в `content/editions/`. Скрипты импорта и сверки фрагментов лежат в `scripts/`. Проект настроен для сборки Next.js на Vercel.

[Источники и редакционная проверка](docs/SOURCES.md) · [Отчёт о скиллах](docs/SKILLS_REPORT.md)

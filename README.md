# movie-app

Клиент: React, Vite. API: Express. Данные пользователей: PostgreSQL (например, Neon), без ORM. Фильмы по-прежнему загружаются из Kinopoisk API.

## Локальный запуск

Нужны Node.js 24 и доступ к PostgreSQL. В `server/.env` задайте:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
MIGRATION_DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
PORT=3000
KINOPOISK_API_KEY=...
KINOPOISK_URL=...
```

```bash
npm ci --prefix server
npm ci --prefix client
npm run db:migrate --prefix server
npm run dev --prefix server
npm run dev --prefix client
```

Откройте адрес Vite из терминала. В разработке Vite перенаправляет `/api` на Express. При сборке Express обслуживает клиент и API с одного адреса.

## Миграции

SQL-файлы лежат в `server/migrations` и применяются командой `npm run db:migrate --prefix server` по порядку имени. Результат записывается в `schema_migrations`; повторный запуск пропускает применённые файлы и останавливается, если применённый файл изменился. Новые изменения схемы оформляйте новым SQL-файлом, а старые не редактируйте.

Первая миграция создаёт пустую таблицу `users`. Перенос существующих данных из MockAPI и создание/редактирование пользователей пока не реализованы. До наполнения таблицы `/api/users` вернёт пустой список.

## Render + Neon

`render.yaml` описывает один бесплатный веб-сервис: собирает Vite-клиент, проверяет типы сервера, запускает миграции перед стартом и затем запускает Express. При создании Blueprint задайте `DATABASE_URL` Neon (pooled), `MIGRATION_DATABASE_URL` Neon (direct), `KINOPOISK_URL` и `KINOPOISK_API_KEY` в Render. Секреты в Git не храните. На бесплатном плане нет отдельной команды перед выпуском, поэтому идемпотентные миграции запускаются при каждом старте, в том числе после простоя.

Отдельный проект Neon `movie-app` создан, первая миграция применена. Развёртывание в Render ожидает рабочие переменные Kinopoisk.

# ☕ Кофейное меню (GitHub Pages + Supabase)

Электронное меню для кофейни на **Next.js 14** (статический экспорт) + **Supabase** + **GitHub Pages (`github.io`)**.

## Что изменено для работы на GitHub Pages

- Убраны серверные API-роуты (`src/app/api/*`) и `SUPABASE_SERVICE_ROLE_KEY` — на `github.io` работает только статика, секретные ключи не должны попадать в браузер.
- Включён статический экспорт в `next.config.js` (`output: 'export'`, `images: { unoptimized: true }`, автоматический `basePath`).
- Чтение и редактирование меню, категорий, настроек и фото в bucket `photos` выполняются напрямую через клиент `@supabase/supabase-js`.
- Вход в режим редактора переведён с серверного PIN на **Supabase Auth** (Email + пароль), а права на изменение данных защищены через RLS-политики в PostgreSQL.
- Добавлен workflow `.github/workflows/deploy.yml` и `public/.nojekyll`.

---

## Подключение к существующей базе Supabase и деплой на GitHub Pages

### 1. Настройка прав в существующей базе Supabase

Ваши таблицы (`categories`, `items`, `site_settings`) и bucket `photos` уже есть — пересоздавать их не нужно.

1. Откройте проект в [Supabase Dashboard](https://supabase.com/dashboard).
2. Перейдите в **SQL Editor** и выполните файл `supabase-github-rls.sql` (он добавит права на запись только для авторизованных пользователей).
3. Перейдите в **Authentication → Users → Add user → Create new user** и создайте аккаунт администратора (Email + пароль) для входа в режим редактора.

### 2. Переменные в GitHub-репозитории

> ⚠️ **Важно:** В `.env.example` исходного проекта ключи были перепутаны местами. Для клиентского сайта на GitHub Pages используйте **только публичный ключ** (`sb_publishable_...` / `anon`). Никогда не добавляйте `sb_secret_...` (`service_role`) в код или переменные сборки!

1. Загрузите проект в репозиторий на GitHub (ветка `main`).
2. Откройте в репозитории **Settings → Secrets and variables → Actions → Variables** (или **Secrets**) и добавьте две переменные:
   - `NEXT_PUBLIC_SUPABASE_URL` — URL вашего проекта (например, `https://dksfhiwiwdjxndmgofai.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — публичный ключ (`sb_publishable_...` / `anon`)

### 3. Включение GitHub Pages

1. В репозитории перейдите в **Settings → Pages**.
2. В разделе **Build and deployment → Source** выберите **GitHub Actions**.
3. После пуша в ветку `main` (или ручного запуска в разделе **Actions**) сайт автоматически соберётся в папку `out/` и опубликуется по адресу `https://<ваш-логин>.github.io/<имя-репозитория>/`.

---

## Локальный запуск

```bash
npm install
cp .env.example .env.local
# Заполните NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Открыть [http://localhost:3000](http://localhost:3000).

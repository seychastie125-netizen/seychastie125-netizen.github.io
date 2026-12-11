-- =============================================
-- Настройка RLS для существующей базы Supabase
-- при работе статического сайта на GitHub Pages
-- (выполнить в Supabase → SQL Editor)
-- =============================================

-- 1. Гарантируем, что в site_settings есть строка настроек по умолчанию
insert into site_settings (id, cafe_name, cafe_subtitle, currency_symbol, show_unavailable_items)
values (1, 'Кофейня', 'Электронное меню', '₽', true)
on conflict (id) do nothing;

-- 2. Чтение всех позиций (чтобы настройка "Показывать отсутствующие блюда" работала для гостей)
drop policy if exists "Public can read available items" on items;
drop policy if exists "Public can read items" on items;
create policy "Public can read items"
  on items for select
  using (true);

-- 3. Права на запись для авторизованного администратора (Supabase Auth)
drop policy if exists "Authenticated can manage categories" on categories;
create policy "Authenticated can manage categories"
  on categories for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can manage items" on items;
create policy "Authenticated can manage items"
  on items for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can manage site settings" on site_settings;
create policy "Authenticated can manage site settings"
  on site_settings for all
  to authenticated
  using (true)
  with check (true);

-- 4. Права на загрузку и удаление фото в bucket "photos" для авторизованного администратора
drop policy if exists "Authenticated can upload photos" on storage.objects;
create policy "Authenticated can upload photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'photos');

drop policy if exists "Authenticated can update photos" on storage.objects;
create policy "Authenticated can update photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'photos');

drop policy if exists "Authenticated can delete photos" on storage.objects;
create policy "Authenticated can delete photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'photos');

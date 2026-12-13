-- Getränkekarte (PDF) – Ergänzung zu schema.sql.
-- Einmal im Supabase SQL Editor ausführen.

-- Link zur aktuellen Karte (null = keine Karte)
alter table public.settings add column if not exists drinks_url text;

-- Öffentlich abrufbar, damit die Anmeldeseite den Link kennt
create or replace function public.drinks_menu_url() returns text
  language sql stable security definer set search_path = ''
  as $$ select drinks_url from public.settings where id = 1 $$;

grant execute on function public.drinks_menu_url() to anon, authenticated;

-- Speicherplatz: öffentlicher Ordner "files", nur PDFs bis 10 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('files', 'files', true, 10485760, array['application/pdf'])
on conflict (id) do nothing;

-- Lesen kann jede:r über den öffentlichen Link. Hochladen, ersetzen, löschen nur Admins.
create policy "Admins sehen Dateien"    on storage.objects for select to authenticated using (bucket_id = 'files' and public.is_admin());
create policy "Admins laden hoch"       on storage.objects for insert to authenticated with check (bucket_id = 'files' and public.is_admin());
create policy "Admins ersetzen Dateien" on storage.objects for update to authenticated using (bucket_id = 'files' and public.is_admin());
create policy "Admins löschen Dateien"  on storage.objects for delete to authenticated using (bucket_id = 'files' and public.is_admin());

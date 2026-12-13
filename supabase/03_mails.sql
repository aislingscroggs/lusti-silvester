-- Benachrichtigung an die Admins bei jeder neuen Anmeldung.
-- Erst ausführen, wenn die Edge Function "notify-admins" deployed ist (siehe README: Mailversand).
-- Vorher die beiden Werte unten ersetzen:
--   DEIN-PROJEKT    → die ID aus deiner Supabase-URL (https://DEIN-PROJEKT.supabase.co)
--   DEIN-GEHEIMNIS  → derselbe Wert wie WEBHOOK_SECRET in supabase/.env
-- Diese Datei mit eingetragenem Geheimnis NICHT committen – nur im SQL Editor einfügen.

-- Rechte für die Edge Functions (Server-Rolle). Neue Supabase-Projekte vergeben die nicht automatisch.
grant usage on schema public to service_role;
grant select, update on public.registrations to service_role;
grant select on public.admins, public.settings to service_role;

create extension if not exists pg_net with schema extensions;

-- Nicht über die API erreichbar (eigenes Schema)
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.config (key text primary key, value text not null);
alter table private.config enable row level security;  -- zusätzlich: keine Policies = kein Zugriff über die API

insert into private.config (key, value) values
  ('notify_url',     'https://DEIN-PROJEKT.supabase.co/functions/v1/notify-admins'),
  ('webhook_secret', 'DEIN-GEHEIMNIS')
on conflict (key) do update set value = excluded.value;

create or replace function private.notify_new_registration() returns trigger
  language plpgsql security definer set search_path = ''
as $$
declare
  u text := (select value from private.config where key = 'notify_url');
  s text := (select value from private.config where key = 'webhook_secret');
begin
  if u is not null then
    perform net.http_post(
      url     := u,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', s),
      body    := jsonb_build_object('record', jsonb_build_object('id', new.id, 'name', new.name, 'guests', new.guests))
    );
  end if;
  return new;
end $$;

drop trigger if exists registrations_notify on public.registrations;
create trigger registrations_notify
  after insert on public.registrations
  for each row execute function private.notify_new_registration();

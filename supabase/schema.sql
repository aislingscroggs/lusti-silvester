-- Silvester Lusti – Datenbank-Schema
-- Einmal komplett im Supabase SQL Editor ausführen (Dashboard → SQL Editor → New query),
-- danach 02_getraenkekarte.sql.
--
-- Wer darf was?
--   Gäste (nicht eingeloggt): sich eintragen (nur Name, E-Mail, Mitbringsel). Nichts lesen.
--   Admins (eingeloggt + in Tabelle admins): alles lesen, abhaken, löschen, Vorlagen ändern.

-- ---------------------------------------------------------------- Tabellen

create table public.registrations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null
              check (length(name) between 3 and 120 and name ~ '\S+\s+\S+'),  -- Vor- und Nachname
  email       text not null
              check (length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  guests      text[] not null default '{}'
              check (cardinality(guests) <= 5 and length(array_to_string(guests, '|')) <= 600),
  sel         boolean[],                       -- Häkchen: [Anmelder:in, Mitbringsel 1, …]; null = alle zugesagt
  sent        boolean not null default false,  -- Mail verschickt?
  sent_at     timestamptz
);

-- Jede E-Mail-Adresse nur einmal
create unique index registrations_email_unique on public.registrations (lower(email));

create table public.settings (
  id           int primary key default 1 check (id = 1),  -- genau eine Zeile
  signup_open  boolean not null default true,
  templates    jsonb
);
insert into public.settings (id) values (1);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ---------------------------------------------------------------- Hilfsfunktionen

create function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

create function public.signup_is_open() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select signup_open from public.settings where id = 1 $$;

grant execute on function public.signup_is_open() to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------- Rechte

alter table public.registrations enable row level security;
alter table public.settings      enable row level security;
alter table public.admins        enable row level security;

-- Gäste dürfen nur diese drei Spalten befüllen (nicht sel/sent), und sonst nichts.
revoke all on public.registrations from anon;
grant insert (name, email, guests) on public.registrations to anon;
revoke all on public.settings from anon;
revoke all on public.admins   from anon;

-- Eingeloggte: Tabellenrechte ausdrücklich vergeben (neue Supabase-Projekte tun das nicht mehr
-- automatisch). Wer was sehen darf, regeln trotzdem die Policies unten: nur Admins.
grant select, insert, update, delete on public.registrations to authenticated;
grant select, update on public.settings to authenticated;
grant select on public.admins to authenticated;

create policy "Eintragen, solange die Anmeldung offen ist"
  on public.registrations for insert to anon, authenticated
  with check (public.signup_is_open() and sent = false and sel is null);

create policy "Admins lesen"   on public.registrations for select to authenticated using (public.is_admin());
create policy "Admins ändern"  on public.registrations for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins löschen" on public.registrations for delete to authenticated using (public.is_admin());

create policy "Admins lesen Einstellungen"  on public.settings for select to authenticated using (public.is_admin());
create policy "Admins ändern Einstellungen" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Admins sehen sich selbst" on public.admins for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- Live-Updates im Admin-Bereich

alter publication supabase_realtime add table public.registrations;

-- ---------------------------------------------------------------- Admin festlegen
-- Nachdem du dich unter Authentication → Users angelegt hast, diese Zeile mit deiner
-- E-Mail-Adresse ausführen (für weitere Admins einfach wiederholen):
--
--   insert into public.admins (user_id) select id from auth.users where email = 'deine@adresse.at';

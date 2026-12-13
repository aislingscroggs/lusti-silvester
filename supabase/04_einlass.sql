-- Einlass: wer von einer Anmeldung schon da ist (gleiche Reihenfolge wie sel).
-- Einmal im Supabase SQL Editor ausführen.
alter table public.registrations add column if not exists checked boolean[];

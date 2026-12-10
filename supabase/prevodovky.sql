-- A.T. Autoservis – databáze problematických převodovek (administrace → Převodovky)
-- Spusťte jednou v Supabase: SQL Editor → New query → vložit → Run. Lze spustit opakovaně.
-- Základní obsah je v repozitáři (src/content/prevodovky/*.json). Řádek v této tabulce má přednost
-- před souborem se stejným slugem; nové převodovky lze přidávat jen zde. Na web jdou po publikování.

create table if not exists prevodovky (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  status text not null default 'koncept' check (status in ('publikovano', 'koncept')),
  data jsonb not null,                 -- celý záznam převodovky (stejná struktura jako JSON v repozitáři)
  updated_at timestamptz not null default now()
);

alter table prevodovky enable row level security;
drop policy if exists "admin all" on prevodovky;
create policy "admin all" on prevodovky for all to authenticated using (is_admin()) with check (is_admin());
-- čtení pro sestavení webu (obsah je redakční, koncepty se na web nedostanou díky filtru při sestavení)
drop policy if exists "public read" on prevodovky;
create policy "public read" on prevodovky for select using (true);

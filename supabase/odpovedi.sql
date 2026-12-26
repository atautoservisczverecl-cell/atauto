-- Odpovědi zákazníkům z administrace: uložené poptávky + historie odeslaných e-mailů.
-- Spustit jednou v Supabase → SQL Editor. Opakované spuštění nevadí, stávající data se nemění.

create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  form text, name text not null, phone text not null default '', email text,
  brand text, model text, year text, engine text, km text, gearbox text, gearbox_code text,
  symptoms text, message text, page text, files int not null default 0,
  status text not null default 'nova' check (status in ('nova', 'odpovezeno', 'hotovo')),
  admin_note text,
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  inquiry_id uuid references inquiries(id) on delete cascade,
  to_email text not null, subject text not null, body text not null, template text,
  created_at timestamptz not null default now()
);
create index if not exists messages_booking on messages (booking_id);
create index if not exists messages_inquiry on messages (inquiry_id);

alter table inquiries enable row level security;
alter table messages enable row level security;
drop policy if exists "admin all" on inquiries;
create policy "admin all" on inquiries for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "admin all" on messages;
create policy "admin all" on messages for all to authenticated using (is_admin()) with check (is_admin());
-- web smí poptávku jen vložit (bez interní poznámky), číst ji může pouze správce
drop policy if exists "public insert" on inquiries;
create policy "public insert" on inquiries for insert to anon, authenticated
  with check (status = 'nova' and admin_note is null and length(name) <= 5000 and length(coalesce(message, '')) <= 5000);
grant insert on inquiries to anon, authenticated;
grant select, update, delete on inquiries to authenticated;
grant select, insert, update, delete on messages to authenticated;
notify pgrst, 'reload schema';

-- Leads table for the "Agendar visita" form (Macororó 16|17 website).
-- Apply in the Supabase SQL editor, then set supabaseUrl / supabaseAnonKey in config.js.

create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  phone       text not null check (char_length(phone) between 6 and 40),
  email       text check (email is null or char_length(email) <= 200),
  interest    text check (interest is null or char_length(interest) <= 120),
  message     text check (message is null or char_length(message) <= 2000),
  source      text default 'web-16-17',
  status      text not null default 'nuevo'
);

alter table public.leads enable row level security;

-- The public website may only INSERT. Nobody can read leads with the anon key;
-- the sales team reads them from the Supabase dashboard (service role).
drop policy if exists "web can insert leads" on public.leads;
create policy "web can insert leads"
  on public.leads for insert
  to anon
  with check (true);

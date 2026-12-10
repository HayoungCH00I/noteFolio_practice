begin;

create table public.guestbook_entries (
  id integer generated always as identity primary key,
  submission_id uuid not null unique,
  name text not null check (char_length(name) <= 30 and name ~ '[^[:space:]]'),
  message text not null check (char_length(message) <= 300 and message ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);

alter table public.guestbook_entries enable row level security;

revoke all on table public.guestbook_entries from public, anon, authenticated;
grant select on table public.guestbook_entries to anon;
grant insert (submission_id, name, message) on table public.guestbook_entries to anon;

create policy "Visitors can read guestbook entries"
on public.guestbook_entries for select to anon
using (true);

create policy "Visitors can write guestbook entries"
on public.guestbook_entries for insert to anon
with check (true);

alter publication supabase_realtime add table public.guestbook_entries;

commit;

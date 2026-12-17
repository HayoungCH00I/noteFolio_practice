begin;

create extension if not exists pgcrypto with schema extensions;
create schema guestbook_private;
revoke all on schema guestbook_private from public, anon, authenticated;

alter table public.guestbook_entries add column can_delete boolean not null default false;

create table guestbook_private.note_passwords (
  entry_id integer primary key references public.guestbook_entries(id) on delete cascade,
  password_hash text not null,
  failed_attempts integer not null default 0,
  blocked_until timestamptz
);
alter table guestbook_private.note_passwords enable row level security;

create function public.guestbook_post_note(p_submission_id uuid, p_name text, p_message text, p_password text)
returns table (id integer, name text, message text, can_delete boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  posted_id integer;
begin
  if p_password is null or char_length(p_password) < 6 or octet_length(p_password) > 72 or p_password !~ '[^[:space:]]' then
    raise exception 'Invalid guestbook password' using errcode = '22023';
  end if;

  insert into public.guestbook_entries as e (submission_id, name, message, can_delete)
  values (p_submission_id, p_name, p_message, true)
  on conflict (submission_id) do nothing
  returning e.id into posted_id;

  if posted_id is not null then
    insert into guestbook_private.note_passwords (entry_id, password_hash)
    values (posted_id, extensions.crypt(p_password, extensions.gen_salt('bf', 10)));
  end if;

  return query select e.id, e.name, e.message, e.can_delete
  from public.guestbook_entries as e where e.submission_id = p_submission_id;
end;
$$;

create function public.guestbook_delete_note(p_id integer, p_password text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  credential guestbook_private.note_passwords%rowtype;
begin
  if p_password is null or char_length(p_password) < 6 or octet_length(p_password) > 72 then
    return 'wrong_password';
  end if;

  select * into credential from guestbook_private.note_passwords where entry_id = p_id for update;
  if not found then
    if exists (select 1 from public.guestbook_entries where id = p_id) then
      return 'no_password';
    end if;
    return 'gone';
  end if;
  if credential.blocked_until > now() then
    return 'try_later';
  end if;

  if extensions.crypt(p_password, credential.password_hash) <> credential.password_hash then
    update guestbook_private.note_passwords
    set failed_attempts = case when credential.failed_attempts = 4 then 0 else credential.failed_attempts + 1 end,
        blocked_until = case when credential.failed_attempts = 4 then now() + interval '1 minute' end
    where entry_id = p_id;
    if credential.failed_attempts = 4 then
      return 'try_later';
    end if;
    return 'wrong_password';
  end if;

  delete from public.guestbook_entries where id = p_id;
  return 'deleted';
end;
$$;

revoke all on function public.guestbook_post_note(uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.guestbook_delete_note(integer, text) from public, anon, authenticated;
grant execute on function public.guestbook_post_note(uuid, text, text, text) to anon;
grant execute on function public.guestbook_delete_note(integer, text) to anon;

commit;

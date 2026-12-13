begin;

create function public.guestbook_edit_note(p_id integer, p_password text, p_name text, p_message text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  credential guestbook_private.note_passwords%rowtype;
begin
  if p_name is null or char_length(p_name) > 12 or p_name !~ '[^[:space:]]'
    or p_message is null or char_length(p_message) > 40 or p_message !~ '[^[:space:]]' then
    return 'invalid_content';
  end if;
  if p_password is null or char_length(p_password) < 6 or octet_length(p_password) > 72 then
    return 'wrong_password';
  end if;

  select * into credential from guestbook_private.note_passwords where entry_id = p_id for update;
  if not found then
    if exists (select 1 from public.guestbook_entries where id = p_id) then return 'no_password'; end if;
    return 'gone';
  end if;
  if credential.blocked_until > now() then return 'try_later'; end if;

  if extensions.crypt(p_password, credential.password_hash) <> credential.password_hash then
    update guestbook_private.note_passwords
    set failed_attempts = case when credential.failed_attempts = 4 then 0 else credential.failed_attempts + 1 end,
        blocked_until = case when credential.failed_attempts = 4 then now() + interval '1 minute' end
    where entry_id = p_id;
    if credential.failed_attempts = 4 then return 'try_later'; end if;
    return 'wrong_password';
  end if;

  update public.guestbook_entries set name = p_name, message = p_message where id = p_id;
  update guestbook_private.note_passwords set failed_attempts = 0, blocked_until = null where entry_id = p_id;
  return 'updated';
end;
$$;

revoke all on function public.guestbook_edit_note(integer, text, text, text) from public, anon, authenticated;
grant execute on function public.guestbook_edit_note(integer, text, text, text) to anon;

commit;

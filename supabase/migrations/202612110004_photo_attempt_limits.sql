begin;

create table public.deskbub_photo_attempts (
  user_id text not null references public.deskbub_accounts(user_id),
  kind text not null check (kind in ('upload','review')),
  request_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id,kind,request_id)
);

alter table public.deskbub_photo_attempts enable row level security;
revoke all on public.deskbub_photo_attempts from public, anon, authenticated;

create function public.deskbub_admit_photo_attempt(p_user_id text,p_kind text,p_request_id uuid)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
begin
  perform pg_advisory_xact_lock(hashtext('photo:'||p_user_id||':'||p_kind));
  delete from deskbub_photo_attempts where user_id=p_user_id and kind=p_kind
    and created_at < now() - interval '15 minutes';
  if (select count(*) from deskbub_photo_attempts where user_id=p_user_id and kind=p_kind) >= 15 then
    return false;
  end if;
  insert into deskbub_photo_attempts(user_id,kind,request_id) values(p_user_id,p_kind,p_request_id)
    on conflict do nothing;
  return found;
end;
$$;

revoke all on function public.deskbub_admit_photo_attempt(text,text,uuid) from public, anon, authenticated;
grant execute on function public.deskbub_admit_photo_attempt(text,text,uuid) to service_role;
notify pgrst, 'reload schema';
commit;

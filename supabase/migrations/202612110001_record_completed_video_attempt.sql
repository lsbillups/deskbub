create or replace function public.deskbub_save_generation_core(p_user_id text,p_id uuid,p_token uuid,p_state jsonb,p_status text,p_result jsonb,p_release boolean)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare j deskbub_animation_jobs;
declare use_reserved_credit boolean;
begin
  perform pg_advisory_xact_lock(hashtext('generation:'||p_user_id));
  select * into j from deskbub_animation_jobs where id=p_id and user_id=p_user_id for update;
  if not found then raise exception 'Job unavailable'; end if;
  if j.status='succeeded' then return to_jsonb(j); end if;
  if j.lease_token is distinct from p_token or j.lease_until<now() then raise exception 'Job lease expired'; end if;
  use_reserved_credit := j.reserved_credit and (
    p_status='succeeded' or (j.kind='video' and j.payload ? 'creem_wallet'
      and coalesce(p_state->>'creemDebitId','') ~ '^cct_[A-Za-z0-9]+$')
  );
  if use_reserved_credit then
    update subscriptions set generations_used=coalesce(generations_used,0)+1 where user_id=p_user_id;
    if not found then raise exception 'Account unavailable'; end if;
  end if;
  if p_status='succeeded' and j.kind='image' then
    insert into generated_pets(user_id,original_url,processed_url)
      select p_user_id,j.payload->>'imageUrl',p_result->>'processedUrl'
      where not exists(select 1 from generated_pets where user_id=p_user_id and processed_url=p_result->>'processedUrl');
  end if;
  if p_status='succeeded' and j.kind='video' then
    update deskbub_animation_jobs set acknowledged_at=now()
      where user_id=p_user_id and kind='image' and status='succeeded'
      and result->>'processedUrl'=j.payload->>'imageUrl';
  end if;
  update deskbub_animation_jobs set state=p_state,status=p_status,result=p_result,
    reserved_credit=case when use_reserved_credit or p_status in ('succeeded','failed') then false else j.reserved_credit end,
    lease_token=case when p_release or p_status<>'pending' then null else p_token end,
    lease_until=case when p_release or p_status<>'pending' then null else now()+interval '90 seconds' end,
    updated_at=now() where id=p_id returning * into j;
  return to_jsonb(j);
end;
$$;

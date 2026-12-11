begin;

create table public.deskbub_creem_wallet_links (
  user_id text primary key references public.deskbub_accounts(user_id),
  customer_id text unique not null check (customer_id ~ '^cust_[A-Za-z0-9]+$')
);
alter table public.deskbub_creem_wallet_links enable row level security;
revoke all on public.deskbub_creem_wallet_links from public, anon, authenticated;
grant select on public.deskbub_creem_wallet_links to service_role;

alter table public.deskbub_checkouts add column paid_at timestamptz;

create function public.deskbub_record_wallet_purchase(
  p_event_id text, p_order_id text, p_user_id text, p_tier text, p_credits integer,
  p_product_id text, p_checkout_id text, p_customer_id text, p_mode text
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare checkout deskbub_checkouts%rowtype;
declare receipt jsonb;
begin
  select * into checkout from deskbub_checkouts where checkout_id=p_checkout_id for update;
  if not found or checkout.user_id is distinct from p_user_id or checkout.product_id is distinct from p_product_id
      or checkout.mode is distinct from p_mode or checkout.plan is distinct from p_tier then
    raise exception 'Checkout identity conflict';
  end if;
  if checkout.paid_at is not null and not exists (
    select 1 from deskbub_purchase_receipts where checkout_id=p_checkout_id and order_id=p_order_id
  ) then raise exception 'Checkout order conflict'; end if;
  insert into deskbub_creem_wallet_links(user_id,customer_id) values(p_user_id,p_customer_id)
    on conflict (user_id) do nothing;
  if not exists(select 1 from deskbub_creem_wallet_links where user_id=p_user_id and customer_id=p_customer_id) then
    raise exception 'Creem customer identity conflict';
  end if;
  receipt := deskbub_grant_purchase(p_event_id,p_order_id,p_user_id,p_tier,p_credits);
  update deskbub_purchase_receipts set checkout_id=p_checkout_id where order_id=p_order_id and checkout_id is null;
  if not exists (select 1 from deskbub_purchase_receipts where order_id=p_order_id and checkout_id=p_checkout_id) then
    raise exception 'Order checkout conflict';
  end if;
  update deskbub_checkouts set paid_at=coalesce(paid_at,now()),updated_at=now() where checkout_id=p_checkout_id;
  return receipt;
end;
$$;

alter table public.deskbub_purchase_receipts add column checkout_id text unique;
revoke all on function public.deskbub_record_wallet_purchase(text,text,text,text,integer,text,text,text,text)
  from public, anon, authenticated;
grant execute on function public.deskbub_record_wallet_purchase(text,text,text,text,integer,text,text,text,text) to service_role;
notify pgrst, 'reload schema';
commit;

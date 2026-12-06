-- Manajemen stok menu.
-- Jalankan setelah schema.sql dan admin.sql.

alter table public.menu_items
  add column if not exists track_stock boolean not null default true,
  add column if not exists stock integer not null default 0,
  add column if not exists daily_stock integer not null default 0,
  add column if not exists minimum_stock integer not null default 3,
  add column if not exists stock_unit text not null default 'porsi';

-- Existing menus keep their current manual availability until the owner
-- explicitly enables stock tracking from the menu form.
update public.menu_items
set track_stock = false
where is_available and stock = 0 and daily_stock = 0;

alter table public.menu_items
  drop constraint if exists menu_stock_nonnegative;
alter table public.menu_items
  add constraint menu_stock_nonnegative check (stock >= 0 and daily_stock >= 0 and minimum_stock >= 0);

do $$ begin
  create type public.stock_move as enum ('masuk', 'keluar', 'koreksi', 'reset_harian');
exception when duplicate_object then null;
end $$;

create table if not exists public.stock_logs (
  id bigint generated always as identity primary key,
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  store_id uuid not null references public.store(id) on delete cascade,
  type public.stock_move not null,
  amount integer not null,
  stock_before integer not null check (stock_before >= 0),
  stock_after integer not null check (stock_after >= 0),
  note text,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists stock_logs_store_created_idx on public.stock_logs(store_id, created_at desc);
create index if not exists stock_logs_item_created_idx on public.stock_logs(menu_item_id, created_at desc);

alter table public.stock_logs enable row level security;

drop policy if exists "public read stock logs" on public.stock_logs;
drop policy if exists "owner read stock logs" on public.stock_logs;
create policy "owner read stock logs" on public.stock_logs for select to authenticated
  using (exists (select 1 from public.store s where s.id = store_id and s.owner_id = auth.uid()) or public.is_admin());

drop policy if exists "admin manage stock logs" on public.stock_logs;
create policy "admin manage stock logs" on public.stock_logs for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.change_menu_stock(
  p_item_id uuid,
  p_type public.stock_move,
  p_amount integer,
  p_note text default null
)
returns public.menu_items
language plpgsql
security definer
set search_path = public
as $$
declare
  current_item public.menu_items;
  next_stock integer;
  previous_stock integer;
  delta integer;
begin
  if p_amount <= 0 then raise exception 'Jumlah stok harus lebih dari 0'; end if;
  select * into current_item from public.menu_items where id = p_item_id for update;
  if current_item is null then raise exception 'Menu tidak ditemukan'; end if;
  if not (exists (select 1 from public.store s where s.id = current_item.store_id and s.owner_id = auth.uid()) or public.is_admin()) then
    raise exception 'Tidak punya akses ke menu ini';
  end if;
  delta := case when p_type = 'keluar' then -p_amount else p_amount end;
  previous_stock := current_item.stock;
  if p_type = 'koreksi' then next_stock := p_amount;
  else next_stock := current_item.stock + delta;
  end if;
  if next_stock < 0 then raise exception 'Stok tidak cukup'; end if;
  -- `is_available` is the manual availability switch. Stock is an
  -- additional public availability condition and is evaluated by the app.
  -- Do not overwrite the manual switch when stock changes.
  update public.menu_items
    set stock = next_stock
    where id = p_item_id
    returning * into current_item;
  insert into public.stock_logs(menu_item_id, store_id, type, amount, stock_before, stock_after, note, actor_id)
  values (p_item_id, current_item.store_id, p_type, next_stock - previous_stock, previous_stock, next_stock, nullif(trim(p_note), ''), auth.uid());
  return current_item;
end;
$$;

grant execute on function public.change_menu_stock(uuid, public.stock_move, integer, text) to authenticated;

create or replace function public.reset_daily_stock()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare changed integer;
begin
  with before as materialized (
    select id, store_id, stock as old_stock
    from public.menu_items
    where track_stock and stock <> daily_stock
  ), updated as (
    update public.menu_items item
    set stock = item.daily_stock
    from before
    where item.id = before.id
    returning item.id, item.store_id, item.stock as new_stock
  )
  insert into public.stock_logs(menu_item_id, store_id, type, amount, stock_before, stock_after, note)
  select updated.id, updated.store_id, 'reset_harian', updated.new_stock - before.old_stock, before.old_stock, updated.new_stock, 'Reset stok harian'
  from updated join before on before.id = updated.id;
  get diagnostics changed = row_count;
  return changed;
end;
$$;

revoke all on function public.reset_daily_stock() from public;

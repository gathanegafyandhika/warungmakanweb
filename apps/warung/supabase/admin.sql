-- Admin panel: profile, role, dan kebijakan RLS untuk admin.
-- Jalankan setelah schema.sql di Supabase SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text,
  role text not null default 'seller' check (role in ('admin', 'seller')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_role_active_idx on public.profiles(role, is_active);
create index if not exists profiles_role_created_idx on public.profiles(role, created_at desc);

alter table public.profiles enable row level security;

-- Semua user baru otomatis mendapat profil seller.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, coalesce(new.email, ''), 'seller')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill user yang sudah ada sebelum admin.sql dijalankan.
insert into public.profiles (id, email, role)
select id, coalesce(email, ''), 'seller'
from auth.users
on conflict (id) do nothing;

-- Helper untuk kebijakan RLS. SECURITY DEFINER agar tidak rekursif ke RLS profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- User hanya bisa membaca profilnya sendiri. Tidak ada policy update untuk user,
-- supaya role dan status aktif tidak bisa diubah dari sisi client.
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select
  to authenticated
  using (id = auth.uid());

drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Admin boleh menulis semua data warung.
drop policy if exists "admin write store" on public.store;
create policy "admin write store" on public.store for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin write menu" on public.menu_items;
create policy "admin write menu" on public.menu_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin manage menu images" on storage.objects;
create policy "admin manage menu images" on storage.objects for all
  to authenticated
  using (bucket_id = 'menu-images' and public.is_admin())
  with check (bucket_id = 'menu-images' and public.is_admin());

-- Bootstrap admin pertama. Ganti email dengan akun yang sudah ada di
-- Authentication > Users.
--
-- update public.profiles
-- set role = 'admin'
-- where email = 'admin@warung.id';

-- Audit trail untuk admin. Jalankan blok ini setelah schema.sql, stock.sql,
-- dan bagian role di atas sudah terpasang.
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  entity_type text not null,
  entity_id text,
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text,
  actor_role text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, created_at desc);

alter table public.audit_logs enable row level security;
drop policy if exists "admin read audit logs" on public.audit_logs;
create policy "admin read audit logs" on public.audit_logs for select
  to authenticated using (public.is_admin());

-- Beri akses tabel agar PostgREST dapat melayani halaman system logs.
grant select on public.audit_logs to authenticated;

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  before_data jsonb;
  after_data jsonb;
  record_data jsonb;
  current_actor uuid;
  current_email text;
  current_role text;
begin
  before_data := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end;
  after_data := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end;
  record_data := coalesce(after_data, before_data);
  current_actor := auth.uid();

  select p.email, p.role into current_email, current_role
  from public.profiles p
  where p.id = current_actor;

  if tg_table_name = 'audit_logs' then
    return coalesce(new, old);
  end if;

  insert into public.audit_logs (
    action, entity_type, entity_id, actor_id, actor_email, actor_role,
    old_data, new_data
  ) values (
    tg_op,
    case when tg_table_schema = 'public' then tg_table_name else tg_table_schema || '.' || tg_table_name end,
    coalesce(record_data ->> 'id', record_data ->> 'menu_item_id', record_data ->> 'path', record_data ->> 'name'),
    current_actor,
    current_email,
    current_role,
    before_data,
    after_data
  );

  return coalesce(new, old);
end;
$$;

revoke all on function public.write_audit_log() from public;
grant execute on function public.write_audit_log() to authenticated;

drop trigger if exists audit_store_changes on public.store;
create trigger audit_store_changes after insert or update or delete on public.store
for each row execute function public.write_audit_log();

drop trigger if exists audit_category_changes on public.categories;
create trigger audit_category_changes after insert or update or delete on public.categories
for each row execute function public.write_audit_log();

drop trigger if exists audit_menu_changes on public.menu_items;
create trigger audit_menu_changes after insert or update or delete on public.menu_items
for each row execute function public.write_audit_log();

drop trigger if exists audit_profile_changes on public.profiles;
create trigger audit_profile_changes after insert or update or delete on public.profiles
for each row execute function public.write_audit_log();

drop trigger if exists audit_stock_log_changes on public.stock_logs;
create trigger audit_stock_log_changes after insert or update or delete on public.stock_logs
for each row execute function public.write_audit_log();

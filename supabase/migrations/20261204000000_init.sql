-- Alumni auth, profiles, and events.
-- Paste this into the Supabase SQL editor once.
--
-- Bootstrap the first administrator:
-- 1. Create the account in the Supabase Auth dashboard (email and password).
-- 2. Run:
--    update public.profiles set role = 'admin' where email = 'you@example.com';

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'member' check (role in ('admin', 'member'))
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  starts_at timestamptz not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.events enable row level security;

-- Reads profiles without triggering row-level security recursion.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;
grant select on public.profiles to authenticated;

create policy "events are public"
  on public.events
  for select
  to anon, authenticated
  using (true);

create policy "admins insert events"
  on public.events
  for insert
  to authenticated
  with check (public.is_admin() and created_by = auth.uid());

create policy "admins update events"
  on public.events
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admins delete events"
  on public.events
  for delete
  to authenticated
  using (public.is_admin());

create policy "read own or admin profile"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

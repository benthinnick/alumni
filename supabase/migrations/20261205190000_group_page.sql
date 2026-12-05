-- Interest tags on a group, and a public roster of display names.
-- Email and the rest of the profile stay private.

create table public.group_interests (
  group_id uuid not null references public.groups (id) on delete cascade,
  name text not null,
  primary key (group_id, name),
  constraint group_interests_name_len check (char_length(name) between 1 and 40)
);

create or replace function public.clean_group_interest()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.name := public.profile_text(new.name, 40);
  if new.name is null then
    raise exception 'interest required';
  end if;
  return new;
end;
$$;

create trigger group_interests_clean
  before insert on public.group_interests
  for each row
  execute function public.clean_group_interest();

revoke all on function public.clean_group_interest() from public;
grant execute on function public.clean_group_interest() to authenticated;

alter table public.group_interests enable row level security;

revoke all on public.group_interests from public, anon, authenticated;

grant select on public.group_interests to anon, authenticated;
grant insert (group_id, name) on public.group_interests to authenticated;

create policy "group interests are public"
  on public.group_interests
  for select
  to anon, authenticated
  using (true);

create policy "creator inserts interests"
  on public.group_interests
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.groups
      where id = group_id
        and created_by = auth.uid()
    )
  );

create or replace function public.group_roster(target uuid)
returns table (
  user_id uuid,
  first_name text,
  surname text,
  is_leader boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    p.first_name,
    p.surname,
    g.created_by = p.id
  from public.group_members as m
  join public.profiles as p on p.id = m.user_id
  join public.groups as g on g.id = m.group_id
  where m.group_id = target
  order by (g.created_by = p.id) desc, p.surname, p.first_name;
$$;

revoke all on function public.group_roster(uuid) from public;
grant execute on function public.group_roster(uuid) to anon, authenticated;

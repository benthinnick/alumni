-- Alumni groups. A person can belong to many groups, once each.
-- member_count is maintained by a trigger. Clients cannot write it.

create or replace function public.is_group_link(value text, kind text)
returns boolean
language sql
immutable
as $$
  select value is null
    or (
      char_length(value) <= 200
      and value ~ '^https://'
      and regexp_replace(
        lower(split_part(split_part(substring(value from 9), '/', 1), ':', 1)),
        '^www\.',
        ''
      ) = any (
        case kind
          when 'telegram' then array['t.me', 'telegram.me']
          when 'whatsapp' then array['wa.me', 'chat.whatsapp.com']
          when 'discord' then array['discord.gg', 'discord.com']
          else array[]::text[]
        end
      )
    );
$$;

revoke all on function public.is_group_link(text, text) from public;
grant execute on function public.is_group_link(text, text) to authenticated;

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  city text not null,
  country text not null,
  telegram_url text,
  whatsapp_url text,
  discord_url text,
  created_by uuid references public.profiles (id) on delete set null,
  member_count integer not null default 0,
  created_at timestamptz not null default now(),
  constraint groups_name_len check (char_length(name) between 1 and 80),
  constraint groups_description_len check (description is null or char_length(description) <= 500),
  constraint groups_city_len check (char_length(city) between 1 and 80),
  constraint groups_country_len check (char_length(country) between 1 and 80),
  constraint groups_member_count_check check (member_count >= 0),
  constraint groups_telegram_url_check check (public.is_group_link(telegram_url, 'telegram')),
  constraint groups_whatsapp_url_check check (public.is_group_link(whatsapp_url, 'whatsapp')),
  constraint groups_discord_url_check check (public.is_group_link(discord_url, 'discord'))
);

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members (user_id);

create or replace function public.clean_group()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.name := public.profile_text(new.name, 80);
  new.description := public.profile_text(new.description, 500);
  new.city := public.profile_text(new.city, 80);
  new.country := public.profile_text(new.country, 80);
  new.telegram_url := public.profile_text(new.telegram_url, 200);
  new.whatsapp_url := public.profile_text(new.whatsapp_url, 200);
  new.discord_url := public.profile_text(new.discord_url, 200);
  new.member_count := 0;
  return new;
end;
$$;

create trigger groups_clean
  before insert on public.groups
  for each row
  execute function public.clean_group();

create or replace function public.sync_group_member_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.groups
      set member_count = member_count + 1
      where id = new.group_id;
    return new;
  end if;

  update public.groups
    set member_count = greatest(member_count - 1, 0)
    where id = old.group_id;
  return old;
end;
$$;

create trigger group_members_count
  after insert or delete on public.group_members
  for each row
  execute function public.sync_group_member_count();

revoke all on function public.clean_group() from public;
revoke all on function public.sync_group_member_count() from public;
grant execute on function public.clean_group() to authenticated;
grant execute on function public.sync_group_member_count() to authenticated;

alter table public.groups enable row level security;
alter table public.group_members enable row level security;

revoke all on public.groups from public, anon, authenticated;
revoke all on public.group_members from public, anon, authenticated;

grant select on public.groups to anon, authenticated;
grant insert (
  name,
  description,
  city,
  country,
  telegram_url,
  whatsapp_url,
  discord_url,
  created_by
) on public.groups to authenticated;

grant select, insert, delete on public.group_members to authenticated;

create policy "groups are public"
  on public.groups
  for select
  to anon, authenticated
  using (true);

create policy "members insert groups"
  on public.groups
  for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "read own membership"
  on public.group_members
  for select
  to authenticated
  using (user_id = auth.uid());

create policy "join as self"
  on public.group_members
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "leave as self"
  on public.group_members
  for delete
  to authenticated
  using (user_id = auth.uid());

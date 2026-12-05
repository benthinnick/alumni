-- Profile details collected at sign-up. Email stays the login.
-- Existing rows keep null profile fields. full_name is removed.

alter table public.profiles
  add column first_name text,
  add column surname text,
  add column nickname text,
  add column graduation_year integer,
  add column class text,
  add column occupation text,
  add column education text;

alter table public.profiles
  drop column full_name;

-- current_date is not immutable, so it cannot appear in a check.
-- The trigger caps the year at the current year. This check rejects only impossible values.
alter table public.profiles
  add constraint profiles_first_name_len check (first_name is null or char_length(first_name) <= 80),
  add constraint profiles_surname_len check (surname is null or char_length(surname) <= 80),
  add constraint profiles_nickname_len check (nickname is null or char_length(nickname) <= 80),
  add constraint profiles_occupation_len check (occupation is null or char_length(occupation) <= 120),
  add constraint profiles_education_len check (education is null or char_length(education) <= 200),
  add constraint profiles_class_check check (class is null or class in ('a', 'b', 'c', 'd', 'e')),
  add constraint profiles_graduation_year_check check (
    graduation_year is null or (graduation_year >= 1950 and graduation_year <= 2100)
  );

create or replace function public.profile_text(value text, max_len integer)
returns text
language sql
immutable
as $$
  select nullif(
    left(
      translate(
        regexp_replace(coalesce(value, ''), '[[:cntrl:]]', '', 'g'),
        '<>',
        ''
      ),
      max_len
    ),
    ''
  );
$$;

revoke all on function public.profile_text(text, integer) from public;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  raw_year text := meta ->> 'graduation_year';
  year_value integer;
  class_value text := lower(public.profile_text(meta ->> 'class', 1));
begin
  if raw_year ~ '^[0-9]{4}$' then
    year_value := raw_year::integer;
    if year_value < 1950 or year_value > extract(year from current_date)::integer then
      year_value := null;
    end if;
  else
    year_value := null;
  end if;

  if class_value is null or class_value not in ('a', 'b', 'c', 'd', 'e') then
    class_value := null;
  end if;

  insert into public.profiles (
    id,
    email,
    first_name,
    surname,
    nickname,
    graduation_year,
    class,
    occupation,
    education
  )
  values (
    new.id,
    new.email,
    public.profile_text(meta ->> 'first_name', 80),
    public.profile_text(meta ->> 'surname', 80),
    public.profile_text(meta ->> 'nickname', 80),
    year_value,
    class_value,
    public.profile_text(meta ->> 'occupation', 120),
    public.profile_text(meta ->> 'education', 200)
  );

  return new;
end;
$$;

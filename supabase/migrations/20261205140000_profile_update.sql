-- A signed-in user can edit their own profile details.
-- Role, id, and email are not included, so those columns stay fixed.

grant update (
  first_name,
  surname,
  nickname,
  graduation_year,
  class,
  occupation,
  education
) on public.profiles to authenticated;

create policy "update own profile"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

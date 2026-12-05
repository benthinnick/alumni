-- Instagram post embeds chosen by an administrator.
-- The permalink is a normalized https://www.instagram.com post, reel, or TV link.

create table public.instagram_embeds (
  id uuid primary key default gen_random_uuid(),
  permalink text not null unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint instagram_embeds_permalink_check check (
    char_length(permalink) <= 200
    and permalink ~ '^https://www\.instagram\.com/(?:[A-Za-z0-9._]+/)?(?:p|reel|tv)/[A-Za-z0-9_-]+/$'
  )
);

alter table public.instagram_embeds enable row level security;

revoke all on public.instagram_embeds from public, anon, authenticated;

grant select on public.instagram_embeds to anon, authenticated;
grant insert (permalink, created_by) on public.instagram_embeds to authenticated;
grant delete on public.instagram_embeds to authenticated;

create policy "instagram embeds are public"
  on public.instagram_embeds
  for select
  to anon, authenticated
  using (true);

create policy "admins insert instagram embeds"
  on public.instagram_embeds
  for insert
  to authenticated
  with check (public.is_admin() and created_by = auth.uid());

create policy "admins delete instagram embeds"
  on public.instagram_embeds
  for delete
  to authenticated
  using (public.is_admin());

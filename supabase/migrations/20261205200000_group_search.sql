-- Search groups by name, city, country, or interest, one page at a time.

create or replace function public.search_groups(
  term text,
  page_number integer,
  page_size integer
)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
declare
  raw text;
  pattern text;
  size integer;
  page integer;
begin
  raw := left(btrim(coalesce(term, '')), 80);
  raw := replace(raw, '\', '\\');
  raw := replace(raw, '%', '\%');
  raw := replace(raw, '_', '\_');
  pattern := case when raw = '' then null else '%' || raw || '%' end;
  size := least(greatest(coalesce(page_size, 10), 1), 50);
  page := greatest(coalesce(page_number, 1), 1);

  return (
    with matched as (
      select g.id
      from public.groups as g
      where pattern is null
        or g.name ilike pattern escape '\'
        or g.city ilike pattern escape '\'
        or g.country ilike pattern escape '\'
        or exists (
          select 1
          from public.group_interests as i
          where i.group_id = g.id
            and i.name ilike pattern escape '\'
        )
    )
    select jsonb_build_object(
      'total', (select count(*) from matched),
      'groups', coalesce((
        select jsonb_agg(to_jsonb(row) order by row.name)
        from (
          select
            g.id,
            g.name,
            g.description,
            g.city,
            g.country,
            g.telegram_url,
            g.whatsapp_url,
            g.discord_url,
            g.member_count,
            coalesce((
              select jsonb_agg(i.name order by i.name)
              from public.group_interests as i
              where i.group_id = g.id
            ), '[]'::jsonb) as interests
          from matched as m
          join public.groups as g on g.id = m.id
          order by g.name
          limit size
          offset (page - 1) * size
        ) as row
      ), '[]'::jsonb)
    )
  );
end;
$$;

revoke all on function public.search_groups(text, integer, integer) from public;
grant execute on function public.search_groups(text, integer, integer) to anon, authenticated;

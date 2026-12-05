-- City and country are optional. A missing country is shown as worldwide.

alter table public.groups
  alter column city drop not null,
  alter column country drop not null;

alter table public.groups
  drop constraint groups_city_len,
  drop constraint groups_country_len;

alter table public.groups
  add constraint groups_city_len check (city is null or char_length(city) between 1 and 80),
  add constraint groups_country_len check (country is null or char_length(country) between 1 and 80);

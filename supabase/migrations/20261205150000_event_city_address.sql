-- City is stored on its own so events can be filtered by it later.
-- Address is the street address. location stays the venue name.
-- Existing rows keep null city and address.

alter table public.events
  add column city text,
  add column address text;

alter table public.events
  add constraint events_city_len check (city is null or char_length(city) <= 80),
  add constraint events_address_len check (address is null or char_length(address) <= 200);

create index events_city_idx on public.events (city);

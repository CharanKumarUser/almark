create index if not exists businesses_status_created_at_idx
  on public.businesses (status, created_at desc);

create index if not exists businesses_status_rating_idx
  on public.businesses (status, rating desc);

create index if not exists businesses_status_category_idx
  on public.businesses (status, lower(category));

create index if not exists businesses_status_state_city_idx
  on public.businesses (status, lower(state), lower(city));

create index if not exists businesses_status_profile_type_idx
  on public.businesses (status, profile_type);

create index if not exists businesses_phone_city_idx
  on public.businesses (phone, lower(city));

create index if not exists businesses_email_city_idx
  on public.businesses (email, lower(city));

create index if not exists businesses_name_city_idx
  on public.businesses (lower(name), lower(city));

create extension if not exists pg_trgm;

create index if not exists businesses_name_trgm_idx
  on public.businesses using gin (name gin_trgm_ops);

create index if not exists businesses_category_trgm_idx
  on public.businesses using gin (category gin_trgm_ops);

create index if not exists businesses_city_trgm_idx
  on public.businesses using gin (city gin_trgm_ops);

create index if not exists businesses_area_trgm_idx
  on public.businesses using gin (area gin_trgm_ops);

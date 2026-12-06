-- Integrasi link Google Maps, GoFood, dan ringkasan rating Google.
-- Jalankan sekali di Supabase SQL Editor setelah schema.sql.

alter table public.store
  add column if not exists google_maps_url text,
  add column if not exists gofood_url text,
  add column if not exists google_rating numeric(2,1),
  add column if not exists google_review_count integer;

alter table public.store
  drop constraint if exists store_google_rating_range;
alter table public.store
  add constraint store_google_rating_range
  check (google_rating between 0 and 5 or google_rating is null);

alter table public.store
  drop constraint if exists store_google_review_count_nonnegative;
alter table public.store
  add constraint store_google_review_count_nonnegative
  check (google_review_count >= 0 or google_review_count is null);

update public.store
set google_maps_url = 'https://share.google/2CDU3IDkQTrNIMUGE',
    gofood_url = 'https://gofood.co.id/malang/restaurant/warung-bu-sul-391ea58a-a04f-412a-8d21-ea66454157b2',
    google_rating = 4.8,
    google_review_count = 18
where name ilike '%bu%sul%';

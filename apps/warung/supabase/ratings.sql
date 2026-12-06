-- Integrasi link Google Maps dan ringkasan rating Google.
-- Jalankan sekali di Supabase SQL Editor setelah schema.sql.

alter table public.store
  drop column if exists gofood_url;

alter table public.store
  add column if not exists google_maps_url text,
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
set google_maps_url = 'https://www.google.com/maps/place/Warung+Makan+Bu+SUL/@-7.9532223,112.606066,17z/data=!3m1!4b1!4m6!3m5!1s0x2e78827aafa573ff:0x34c2932d9f724f43!8m2!3d-7.9532276!4d112.6086409!16s%2Fg%2F11bxfqgfmv?hl=id&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D',
    google_rating = 4.8,
    google_review_count = 18
where name ilike '%bu%sul%';

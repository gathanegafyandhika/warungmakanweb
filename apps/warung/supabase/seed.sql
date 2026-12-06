-- Contoh data awal: 1 toko, 3 kategori, 8 menu.
-- Jalankan setelah membuat satu user penjual di Supabase Authentication.
-- Script memakai user pertama yang ada di auth.users sebagai pemilik toko.

do $$
declare
  owner uuid;
  sid uuid;
  cat_makanan uuid;
  cat_lauk uuid;
  cat_minum uuid;
begin
  select id into owner from auth.users order by created_at asc limit 1;

  if owner is null then
    raise notice 'Belum ada user di auth.users. Buat user penjual dulu, lalu jalankan ulang seed ini.';
    return;
  end if;

  insert into public.store (
    owner_id, name, tagline, address, latitude, longitude,
    whatsapp, instagram, opening_hours, google_maps_url,
    google_rating, google_review_count, is_open
  )
  values (
    owner,
    'Warung Nasi Bu''Sul',
    'Masakan rumahan, rasa yang selalu dirindukan.',
    'Jl. Sumbersari Gg. II, Sumbersari, Kec. Lowokwaru, Kota Malang, Jawa Timur 65145',
    -7.9532276,
    112.6086409,
    '0821-3109-2076',
    '@warungnasibusul',
    'Senin sampai Sabtu, pukul 06.00 sampai 15.00',
    'https://www.google.com/maps/place/Warung+Makan+Bu+SUL/@-7.9532223,112.606066,17z/data=!3m1!4b1!4m6!3m5!1s0x2e78827aafa573ff:0x34c2932d9f724f43!8m2!3d-7.9532276!4d112.6086409!16s%2Fg%2F11bxfqgfmv?hl=id&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D',
    4.8,
    18,
    true
  )
  on conflict (owner_id) do nothing;

  select id into sid from public.store where owner_id = owner;

  if exists (select 1 from public.categories where store_id = sid) then
    raise notice 'Data menu sudah ada. Seed dilewati.';
    return;
  end if;

  insert into public.categories (store_id, name, sort_order)
  values (sid, 'Makanan', 1) returning id into cat_makanan;

  insert into public.categories (store_id, name, sort_order)
  values (sid, 'Lauk', 2) returning id into cat_lauk;

  insert into public.categories (store_id, name, sort_order)
  values (sid, 'Minuman', 3) returning id into cat_minum;

  insert into public.menu_items
    (store_id, category_id, name, description, price, image_url, is_available, sort_order)
  values
    (sid, cat_makanan, 'Nasi Campur Nusa', 'Nasi hangat, ayam suwir, telur bumbu bali, dan sambal.', 18000, 'https://images.pexels.com/photos/37095603/pexels-photo-37095603.jpeg?auto=compress&cs=tinysrgb&w=900', true, 1),
    (sid, cat_makanan, 'Nasi Goreng Kampung', 'Nasi goreng dengan ikan asin, kangkung, dan telur mata sapi.', 17000, 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=900', true, 2),
    (sid, cat_makanan, 'Mie Goreng Jawa', 'Mie kuning dengan bumbu bawang, kol, dan ayam.', 15000, 'https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg?auto=compress&cs=tinysrgb&w=900', true, 3),
    (sid, cat_lauk, 'Ayam Goreng Kremes', 'Ayam ungkep gurih dengan kremesan renyah dan lalapan.', 22000, 'https://images.pexels.com/photos/9872916/pexels-photo-9872916.jpeg?auto=compress&cs=tinysrgb&w=900', true, 4),
    (sid, cat_lauk, 'Tempe Mendoan', 'Tempe tipis berbalut adonan, digoreng setengah matang.', 8000, 'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=900', true, 5),
    (sid, cat_lauk, 'Perkedel Kentang', 'Dua potong perkedel kentang goreng.', 6000, 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=900', true, 6),
    (sid, cat_minum, 'Es Teh Jawa', 'Teh melati dingin dengan gula batu.', 5000, 'https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=900', true, 7),
    (sid, cat_minum, 'Jeruk Peras', 'Jeruk peras segar, bisa panas atau dingin.', 7000, 'https://images.pexels.com/photos/1059905/pexels-photo-1059905.jpeg?auto=compress&cs=tinysrgb&w=900', false, 8);

  raise notice 'Seed selesai: 3 kategori dan 8 menu ditambahkan.';
end $$;

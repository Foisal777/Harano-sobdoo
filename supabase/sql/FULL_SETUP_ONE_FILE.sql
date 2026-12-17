-- =====================================================================
--  হারানো শব্দ (Harano Shobdo) — FULL SETUP, ONE FILE / এক ফাইলে পুরো সেটআপ
-- =====================================================================
--
--  🇧🇩 বাংলায় ধাপে ধাপে (click-by-click):
--  -------------------------------------------------------------------
--  ১. https://supabase.com → Login → আপনার project খুলুন।
--     (Project না থাকলে: New project → নাম দিন "harano-shobdo" →
--      Region: Singapore (ap-southeast-1) → database password শক্ত দিন
--      ও কোথাও লিখে রাখুন → Create new project → ২ মিনিট অপেক্ষা।)
--  ২. বাম পাশের মেনুতে "SQL Editor" ক্লিক করুন।
--  ৩. উপরে "+ New query" ক্লিক করুন।
--  ৪. এই পুরো ফাইলটা কপি করে সেখানে paste করুন।
--  ৫. নিচে ডানদিকে সবুজ "Run" বাটনে ক্লিক করুন (বা Ctrl+Enter)।
--  ৬. নিচে result-এ "FULL SETUP DONE" দেখলে বুঝবেন সেটআপ শেষ ✅
--     (লাল error দেখলে error-এর লেখাটা কপি করে Muse-কে পাঠান,
--      নিজে নিজে ঠিক করতে যাবেন না।)
--  ৭. এই ফাইল আবার Run করলেও সমস্যা নেই — আগের data মুছবে না
--     (idempotent: create if not exists / on conflict do nothing)।
--
--  👑 ADMIN বানানো (সেটআপের পরে, একবার):
--  -------------------------------------------------------------------
--  ক. বাম মেনু → "Authentication" → "Users" → "Add user" →
--     "Create new user" ক্লিক করুন।
--  খ. আপনার admin email + শক্ত password দিন →
--     "Auto Confirm User" ON করুন → "Create user"।
--  গ. আবার SQL Editor → New query → নিচের এই এক লাইনটা চালান
--     (email-টা নিজের admin email দিয়ে বদলে নিন):
--
--       update public.profiles set role = 'admin'
--       where email = 'admin@example.com';   -- ← নিজের email বসান
--
--     Result-এ "ADMIN DONE" দেখতে চাইলে এইটা চালান:
--
--       select case when exists (
--         select 1 from public.profiles
--         where email = 'admin@example.com' and role = 'admin')
--       then 'ADMIN DONE' else 'ADMIN NOT FOUND — email ঠিক আছে কিনা দেখুন'
--       end as result;
--
--  ঘ. তারপর website-এ /foisal পেজে গিয়ে ওই email/password দিয়ে login।
--     (মনে রাখবেন: admin শুধু /foisal-এ। /admin পেজে 404 আসবে — এটাই ঠিক।)
--
--  🇬🇧 English steps:
--  -------------------------------------------------------------------
--  1. https://supabase.com → log in → open your project
--     (or New project → name "harano-shobdo" → Region Singapore →
--      strong database password, saved somewhere → Create → wait ~2 min).
--  2. Left menu → "SQL Editor" → "+ New query".
--  3. Paste this ENTIRE file → click green "Run" (or Ctrl+Enter).
--  4. See "FULL SETUP DONE" in the result = setup complete ✅
--     (Red error? Copy the exact error text and send it to Muse.)
--  5. Safe to re-run: it will not delete existing data.
--  6. Make yourself admin: Authentication → Users → Add user →
--     Create new user (your email + strong password, Auto Confirm ON),
--     then run the UPDATE above with your real email.
--     Log in at /foisal on the website (/admin intentionally 404s).
--
--  ⚠️ এই ফাইলে কোনো আসল password/key নেই। Demo data is_demo=true দিয়ে
--     চিহ্নিত — ফাইলের শেষে commented delete statement আছে, চাইলে মুছতে পারবেন।
--  ⚠️ No real passwords/keys in this file. Demo rows are flagged
--     is_demo=true; a commented-out delete at the end removes them.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. Extensions / এক্সটেনশন
-- ---------------------------------------------------------------------
create extension if not exists pgcrypto;   -- gen_random_uuid()

-- PostGIS optional: থাকলে চালু হবে, না থাকলে error ছাড়াই এগিয়ে যাবে।
-- (Map-এর জন্য lat/lng column-ই যথেষ্ট; PostGIS পরে লাগলে চালু করা যাবে।)
-- PostGIS is optional/guarded: enables if available, skips silently if not.
do $$
begin
  begin
    create extension if not exists postgis;
  exception when others then
    raise notice 'PostGIS not enabled (optional) — continuing without it.';
  end;
end $$;


-- ---------------------------------------------------------------------
-- 1. Enums / টাইপ
-- ---------------------------------------------------------------------
do $$ begin
  create type public.voice_type as enum ('dada', 'dadi');
  -- দাদার কণ্ঠ / দাদির কণ্ঠ — recording-এর আগে এই কার্ড বাছতেই হবে
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.recording_status as enum
    ('pending', 'approved', 'rejected', 'flagged');
  -- pending = admin দেখেনি, approved = সবার জন্য live,
  -- rejected = বাতিল, flagged = report এসেছে, আবার দেখতে হবে
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------
-- 2. Helper: is_admin() — RLS policy-তে ব্যবহার হয়
--    profiles table-এ role='admin' থাকলেই true.
-- ---------------------------------------------------------------------
-- (profiles table নিচে বানানো হচ্ছে; function-টা তার পরে বানানো হয়েছে
--  section 4-এ, যাতে table আগে থাকে।)


-- ---------------------------------------------------------------------
-- 3. Tables / টেবিল
-- ---------------------------------------------------------------------

-- বিভাগ (8) ----------------------------------------------------------
create table if not exists public.divisions (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name_bn    text not null,
  name_en    text not null,
  lat        double precision,
  lng        double precision,
  sort_order int  not null default 0,
  created_at timestamptz not null default now()
);

-- জেলা (64) ----------------------------------------------------------
create table if not exists public.districts (
  id          uuid primary key default gen_random_uuid(),
  division_id uuid not null references public.divisions(id) on delete restrict,
  slug        text not null unique,
  name_bn     text not null,
  name_en     text not null,
  lat         double precision,
  lng         double precision,
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists idx_districts_division on public.districts(division_id);

-- উপজেলা -------------------------------------------------------------
create table if not exists public.upazilas (
  id          uuid primary key default gen_random_uuid(),
  district_id uuid not null references public.districts(id) on delete cascade,
  slug        text not null unique,
  name_bn     text not null,
  name_en     text not null,
  lat         double precision,
  lng         double precision,
  created_at  timestamptz not null default now()
);
create index if not exists idx_upazilas_district on public.upazilas(district_id);

-- থানা — metropolitan (শহরের মেট্রোপলিটন থানা) / police (সাধারণ থানা) --
create table if not exists public.thanas (
  id          uuid primary key default gen_random_uuid(),
  district_id uuid not null references public.districts(id) on delete cascade,
  upazila_id  uuid references public.upazilas(id) on delete set null,
  slug        text not null unique,
  name_bn     text not null,
  name_en     text not null,
  kind        text not null default 'police'
              check (kind in ('metropolitan', 'police')),
  lat         double precision,
  lng         double precision,
  created_at  timestamptz not null default now()
);
create index if not exists idx_thanas_district on public.thanas(district_id);

-- ইউনিয়ন -------------------------------------------------------------
create table if not exists public.unions (
  id          uuid primary key default gen_random_uuid(),
  upazila_id  uuid not null references public.upazilas(id) on delete cascade,
  district_id uuid references public.districts(id) on delete cascade,
  slug        text not null unique,
  name_bn     text not null,
  name_en     text not null,
  lat         double precision,
  lng         double precision,
  created_at  timestamptz not null default now()
);
create index if not exists idx_unions_upazila on public.unions(upazila_id);

-- গ্রাম ---------------------------------------------------------------
create table if not exists public.villages (
  id          uuid primary key default gen_random_uuid(),
  union_id    uuid references public.unions(id) on delete set null,
  upazila_id  uuid references public.upazilas(id) on delete set null,
  district_id uuid references public.districts(id) on delete cascade,
  slug        text not null unique,
  name_bn     text not null,
  name_en     text,
  lat         double precision,
  lng         double precision,
  created_at  timestamptz not null default now()
);
create index if not exists idx_villages_district on public.villages(district_id);

-- ধারণা / Concept — মূল শব্দের অর্থ (যেমন: পানি, মা, বাজার) --------------
create table if not exists public.concepts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title_bn     text not null,
  title_en     text,
  meaning_bn   text,
  meaning_en   text,
  category     text,                       -- যেমন: খাবার, পরিবার, প্রকৃতি
  status       public.recording_status not null default 'approved',
  is_demo      boolean not null default false,
  created_by   uuid,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- রূপ / Variant — একই ধারণা এলাকাভেদে যেভাবে বলা হয়
-- যেকোনো level-এ লাগানো যায়: district / upazila / thana / union /
-- village — অথবা national (সারা দেশে)। একটার বেশি level একসাথে না।
create table if not exists public.variants (
  id           uuid primary key default gen_random_uuid(),
  concept_id   uuid not null references public.concepts(id) on delete cascade,
  word_bn      text not null,              -- যেমন: ফানি
  pronunciation text,                      -- যেমন: phani
  meaning_bn   text,
  note_bn      text,                       -- এলাকার গল্প/ব্যাখ্যা
  level        text not null default 'district'
               check (level in ('national','district','upazila','thana','union','village')),
  district_id  uuid references public.districts(id) on delete cascade,
  upazila_id   uuid references public.upazilas(id) on delete cascade,
  thana_id     uuid references public.thanas(id) on delete cascade,
  union_id     uuid references public.unions(id) on delete cascade,
  village_id   uuid references public.villages(id) on delete cascade,
  status       public.recording_status not null default 'pending',
  is_demo      boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- ঠিক একটা level-এর id থাকবে, level অনুযায়ী মিলতে হবে:
  constraint variants_level_match check (
    (level = 'national' and district_id is null and upazila_id is null
       and thana_id is null and union_id is null and village_id is null)
    or (level = 'district' and district_id is not null and upazila_id is null
       and thana_id is null and union_id is null and village_id is null)
    or (level = 'upazila' and upazila_id is not null and district_id is null
       and thana_id is null and union_id is null and village_id is null)
    or (level = 'thana' and thana_id is not null and district_id is null
       and upazila_id is null and union_id is null and village_id is null)
    or (level = 'union' and union_id is not null and district_id is null
       and upazila_id is null and thana_id is null and village_id is null)
    or (level = 'village' and village_id is not null and district_id is null
       and upazila_id is null and thana_id is null and union_id is null)
  )
);
create index if not exists idx_variants_concept  on public.variants(concept_id);
create index if not exists idx_variants_district on public.variants(district_id);
create index if not exists idx_variants_status   on public.variants(status);

-- রেকর্ডিং / Recording — দাদা/দাদির কণ্ঠ -------------------------------
create table if not exists public.recordings (
  id             uuid primary key default gen_random_uuid(),
  variant_id     uuid references public.variants(id) on delete cascade,
  concept_id     uuid references public.concepts(id) on delete set null,
  district_id    uuid references public.districts(id) on delete set null,
  upazila_id     uuid references public.upazilas(id) on delete set null,
  thana_id       uuid references public.thanas(id) on delete set null,
  voice_type     public.voice_type not null,   -- 'dada' | 'dadi' (বাধ্যতামূলক)
  speaker_name   text,                          -- যেমন: রহিমা বেগম (দাদি)
  speaker_age    int check (speaker_age is null or (speaker_age between 3 and 120)),
  era            text check (era is null or era in ('1952','1971','today','2100')),
  audio_url      text,                          -- R2 public URL
  audio_path     text,                          -- R2 bucket-এর ভেতরের path
  duration_sec   numeric check (duration_sec is null or duration_sec >= 0),
  transcript_bn  text,
  consent        boolean not null default false, -- অনুমতি ছাড়া submit হবে না
  status         public.recording_status not null default 'pending',
  is_demo        boolean not null default false,
  session_id     text,                          -- visitor-এর browser session
  vote_count     int not null default 0,
  approved_by    uuid,
  approved_at    timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists idx_recordings_variant  on public.recordings(variant_id);
create index if not exists idx_recordings_district on public.recordings(district_id);
create index if not exists idx_recordings_status   on public.recordings(status);

-- ভোট / Vote — "এটাই বলি" (এক session এক recording-এ একবারই) ----------
create table if not exists public.votes (
  id           uuid primary key default gen_random_uuid(),
  recording_id uuid not null references public.recordings(id) on delete cascade,
  session_id   text not null,
  created_at   timestamptz not null default now(),
  constraint votes_unique_session_recording unique (session_id, recording_id)
);
create index if not exists idx_votes_recording on public.votes(recording_id);

-- রিপোর্ট / Report — ভুল/অপত্তিকর content জানানো -----------------------
create table if not exists public.reports (
  id           uuid primary key default gen_random_uuid(),
  recording_id uuid references public.recordings(id) on delete cascade,
  variant_id   uuid references public.variants(id) on delete cascade,
  reason       text not null check (char_length(reason) between 3 and 500),
  details      text check (details is null or char_length(details) <= 2000),
  session_id   text,
  status       text not null default 'open'
               check (status in ('open','reviewed','dismissed','actioned')),
  created_at   timestamptz not null default now(),
  constraint reports_target check (recording_id is not null or variant_id is not null)
);
create index if not exists idx_reports_status on public.reports(status);

-- প্রোফাইল / Profile — admin/editor চেনার জন্য -------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null unique,
  display_name text,
  role         text not null default 'user'
               check (role in ('admin','editor','user')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- সাইট সেটিংস / Site settings — একটাই row (id = 1) ---------------------
create table if not exists public.site_settings (
  id               int primary key check (id = 1),
  site_name_bn     text not null default 'হারানো শব্দ',
  site_name_en     text not null default 'Harano Shobdo',
  tagline_bn       text default 'বাংলাদেশের মুখের ভাষার জীবন্ত আর্কাইভ',
  announcement_bn  text,
  maintenance_mode boolean not null default false,
  feature_flags    jsonb not null default '{}'::jsonb,
  social_links     jsonb not null default '{}'::jsonb,
  updated_at       timestamptz not null default now()
);

-- পরিবারের ভল্ট / Family vault — private, public read নেই --------------
create table if not exists public.family_vaults (
  id               uuid primary key default gen_random_uuid(),
  family_name      text not null,
  owner_email      text,
  access_code_hash text,                  -- কখনো plain code রাখা যাবে না
  is_demo          boolean not null default false,
  created_at       timestamptz not null default now()
);

-- টাইম ক্যাপসুল / Capsule — নির্দিষ্ট তারিখের আগে খোলা যাবে না ---------
create table if not exists public.capsules (
  id              uuid primary key default gen_random_uuid(),
  vault_id        uuid references public.family_vaults(id) on delete cascade,
  title           text not null,
  message_bn      text,
  audio_url       text,
  audio_path      text,
  recipient_name  text,
  recipient_email text,
  unlock_at       timestamptz not null,
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists idx_capsules_vault on public.capsules(vault_id);

-- অডিট লগ / Audit log — admin কী করল তার হিসাব -------------------------
create table if not exists public.audit_logs (
  id         uuid primary key default gen_random_uuid(),
  actor_id   uuid,
  actor_email text,
  action     text not null,               -- যেমন: recording.approve
  entity     text,                        -- যেমন: recordings
  entity_id  uuid,
  details    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_created on public.audit_logs(created_at desc);

-- ব্যান / Ban — spam session/email আটকানো --------------------------------
create table if not exists public.bans (
  id           uuid primary key default gen_random_uuid(),
  session_id   text,
  email        text,
  ip_hash      text,                      -- raw IP রাখা হয় না, hash রাখা হয়
  reason       text,
  banned_until timestamptz,               -- null = স্থায়ী
  created_by   uuid,
  created_at   timestamptz not null default now(),
  constraint bans_target check (session_id is not null or email is not null or ip_hash is not null)
);


-- ---------------------------------------------------------------------
-- 4. Helper function + auto-profile trigger
-- ---------------------------------------------------------------------

-- বর্তমান login করা user admin কিনা?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Authentication-এ নতুন user তৈরি হলেই profiles-এ row বানিয়ে দেয়,
-- যাতে উপরের UPDATE দিয়ে সহজে admin করা যায়।
-- New auth user → automatic profiles row (role 'user' by default).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- আগে থেকে থাকা auth user-দের জন্য profiles row (থাকলে বাদ):
insert into public.profiles (id, email, role)
select id, email, 'user' from auth.users
where email is not null
on conflict (id) do nothing;


-- ---------------------------------------------------------------------
-- 5. Row Level Security (RLS) — প্রতিটা table-এ ON
--    নিয়ম: public শুধু approved দেখবে; visitor login ছাড়াই pending
--    recording / vote / report দিতে পারবে; admin সব পারবে;
--    vault/capsule/audit/ban public একদমই দেখবে না।
--    Rules: public reads approved only; anon may insert pending
--    recordings, votes and reports; admin (profiles.role='admin')
--    has full access; vault/capsule/audit/bans have NO public read.
--    (Server-এর service_role key RLS bypass করে — ওটা শুধু server-এ।)
-- ---------------------------------------------------------------------
alter table public.divisions     enable row level security;
alter table public.districts     enable row level security;
alter table public.upazilas      enable row level security;
alter table public.thanas        enable row level security;
alter table public.unions        enable row level security;
alter table public.villages      enable row level security;
alter table public.concepts      enable row level security;
alter table public.variants      enable row level security;
alter table public.recordings    enable row level security;
alter table public.votes         enable row level security;
alter table public.reports       enable row level security;
alter table public.profiles      enable row level security;
alter table public.site_settings enable row level security;
alter table public.family_vaults enable row level security;
alter table public.capsules      enable row level security;
alter table public.audit_logs    enable row level security;
alter table public.bans          enable row level security;

-- --- এলাকা (geo): সবাই পড়তে পারবে, শুধু admin বদলাতে পারবে -----------
drop policy if exists divisions_public_read on public.divisions;
create policy divisions_public_read on public.divisions
  for select to anon, authenticated using (true);
drop policy if exists divisions_admin_all on public.divisions;
create policy divisions_admin_all on public.divisions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists districts_public_read on public.districts;
create policy districts_public_read on public.districts
  for select to anon, authenticated using (true);
drop policy if exists districts_admin_all on public.districts;
create policy districts_admin_all on public.districts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists upazilas_public_read on public.upazilas;
create policy upazilas_public_read on public.upazilas
  for select to anon, authenticated using (true);
drop policy if exists upazilas_admin_all on public.upazilas;
create policy upazilas_admin_all on public.upazilas
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists thanas_public_read on public.thanas;
create policy thanas_public_read on public.thanas
  for select to anon, authenticated using (true);
drop policy if exists thanas_admin_all on public.thanas;
create policy thanas_admin_all on public.thanas
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists unions_public_read on public.unions;
create policy unions_public_read on public.unions
  for select to anon, authenticated using (true);
drop policy if exists unions_admin_all on public.unions;
create policy unions_admin_all on public.unions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists villages_public_read on public.villages;
create policy villages_public_read on public.villages
  for select to anon, authenticated using (true);
drop policy if exists villages_admin_all on public.villages;
create policy villages_admin_all on public.villages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Concepts / Variants: public শুধু approved, admin সব ---------------
drop policy if exists concepts_public_read on public.concepts;
create policy concepts_public_read on public.concepts
  for select to anon, authenticated using (status = 'approved');
drop policy if exists concepts_admin_all on public.concepts;
create policy concepts_admin_all on public.concepts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists variants_public_read on public.variants;
create policy variants_public_read on public.variants
  for select to anon, authenticated using (status = 'approved');
-- Visitor নতুন variant প্রস্তাব করতে পারবে — কিন্তু pending হিসেবে,
-- admin approve না করলে public দেখবে না।
drop policy if exists variants_anon_insert_pending on public.variants;
create policy variants_anon_insert_pending on public.variants
  for insert to anon, authenticated
  with check (status = 'pending' and is_demo = false);
drop policy if exists variants_admin_all on public.variants;
create policy variants_admin_all on public.variants
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Recordings: public শুধু approved; visitor pending জমা দিতে পারবে --
drop policy if exists recordings_public_read on public.recordings;
create policy recordings_public_read on public.recordings
  for select to anon, authenticated using (status = 'approved');
drop policy if exists recordings_anon_insert_pending on public.recordings;
create policy recordings_anon_insert_pending on public.recordings
  for insert to anon, authenticated
  with check (
    status = 'pending'          -- নিজে নিজে approve করা যাবে না
    and is_demo = false
    and consent = true          -- অনুমতি ছাড়া recording নেওয়া হবে না
    and voice_type in ('dada', 'dadi')
    and session_id is not null
    and char_length(session_id) between 8 and 128
  );
drop policy if exists recordings_admin_all on public.recordings;
create policy recordings_admin_all on public.recordings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- নিজের রেকর্ডিং (pending সহ) নিজে পড়া যাবে — প্রোফাইল "আমার কণ্ঠ" তালিকা
drop policy if exists recordings_own_read on public.recordings;
create policy recordings_own_read on public.recordings
  for select to authenticated using (user_id = auth.uid());

-- --- Votes ("এটাই বলি"): count দেখা যাবে, vote দেওয়া যাবে,
--     কিন্তু এক session এক recording-এ একবারই (unique constraint) -----
drop policy if exists votes_public_read on public.votes;
create policy votes_public_read on public.votes
  for select to anon, authenticated using (true);
drop policy if exists votes_anon_insert on public.votes;
create policy votes_anon_insert on public.votes
  for insert to anon, authenticated
  with check (
    session_id is not null
    and char_length(session_id) between 8 and 128
    and exists (
      select 1 from public.recordings r
      where r.id = recording_id and r.status = 'approved'
    )
  );
drop policy if exists votes_admin_all on public.votes;
create policy votes_admin_all on public.votes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Reports: visitor report দিতে পারবে, কিন্তু কারো report পড়তে
--     পারবে না (শুধু admin) ---------------------------------------------
drop policy if exists reports_anon_insert on public.reports;
create policy reports_anon_insert on public.reports
  for insert to anon, authenticated
  with check (status = 'open');
drop policy if exists reports_admin_all on public.reports;
create policy reports_admin_all on public.reports
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Profiles: নিজেরটা নিজে দেখা, admin সব ------------------------------
drop policy if exists profiles_own_read on public.profiles;
create policy profiles_own_read on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Site settings: সবাই পড়বে, admin বদলাবে ----------------------------
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists site_settings_admin_all on public.site_settings;
create policy site_settings_admin_all on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Family vault / Capsule: NO public read (private) ------------------
-- App server-side (service_role) দিয়ে access code যাচাই করে খুলবে।
drop policy if exists family_vaults_admin_all on public.family_vaults;
create policy family_vaults_admin_all on public.family_vaults
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists capsules_admin_all on public.capsules;
create policy capsules_admin_all on public.capsules
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- --- Audit logs / Bans: শুধু admin ---------------------------------------
drop policy if exists audit_logs_admin_all on public.audit_logs;
create policy audit_logs_admin_all on public.audit_logs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists bans_admin_all on public.bans;
create policy bans_admin_all on public.bans
  for all to authenticated using (public.is_admin()) with check (public.is_admin());


-- ---------------------------------------------------------------------
-- 6. Seed: ৮ বিভাগ (8 divisions)
--    lat/lng = আনুমানিক কেন্দ্রবিন্দু (approximate centroids)
-- ---------------------------------------------------------------------
insert into public.divisions (slug, name_bn, name_en, lat, lng, sort_order) values
  ('dhaka',      'ঢাকা',      'Dhaka',      23.8103, 90.4125, 1),
  ('chattogram', 'চট্টগ্রাম',  'Chattogram', 22.3569, 91.7832, 2),
  ('khulna',     'খুলনা',     'Khulna',     22.8456, 89.5403, 3),
  ('rajshahi',   'রাজশাহী',   'Rajshahi',   24.3745, 88.6042, 4),
  ('barishal',   'বরিশাল',    'Barishal',   22.7010, 90.3535, 5),
  ('sylhet',     'সিলেট',     'Sylhet',     24.9045, 91.8696, 6),
  ('rangpur',    'রংপুর',     'Rangpur',    25.7439, 89.2752, 7),
  ('mymensingh', 'ময়মনসিংহ',  'Mymensingh', 24.7471, 90.4203, 8)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 7. Seed: ৬৪ জেলা (64 districts) — আসল নাম (বাংলা + English)
-- ---------------------------------------------------------------------
insert into public.districts (division_id, slug, name_bn, name_en, lat, lng)
select d.id, v.slug, v.name_bn, v.name_en, v.lat, v.lng
from (values
  -- ঢাকা বিভাগ (13)
  ('dhaka','dhaka','ঢাকা','Dhaka',23.8103,90.4125),
  ('dhaka','faridpur','ফরিদপুর','Faridpur',23.6070,89.8429),
  ('dhaka','gazipur','গাজীপুর','Gazipur',24.0023,90.4264),
  ('dhaka','gopalganj','গোপালগঞ্জ','Gopalganj',23.0050,89.8267),
  ('dhaka','kishoreganj','কিশোরগঞ্জ','Kishoreganj',24.4339,90.7866),
  ('dhaka','madaripur','মাদারীপুর','Madaripur',23.1641,90.1897),
  ('dhaka','manikganj','মানিকগঞ্জ','Manikganj',23.8617,90.0003),
  ('dhaka','munshiganj','মুন্সীগঞ্জ','Munshiganj',23.5422,90.5305),
  ('dhaka','narayanganj','নারায়ণগঞ্জ','Narayanganj',23.6238,90.5000),
  ('dhaka','narsingdi','নরসিংদী','Narsingdi',23.9322,90.7151),
  ('dhaka','rajbari','রাজবাড়ী','Rajbari',23.7574,89.6444),
  ('dhaka','shariatpur','শরীয়তপুর','Shariatpur',23.2423,90.4348),
  ('dhaka','tangail','টাঙ্গাইল','Tangail',24.2513,89.9167),
  -- চট্টগ্রাম বিভাগ (11)
  ('chattogram','bandarban','বান্দরবান','Bandarban',22.1953,92.2184),
  ('chattogram','brahmanbaria','ব্রাহ্মণবাড়িয়া','Brahmanbaria',23.9570,91.1119),
  ('chattogram','chandpur','চাঁদপুর','Chandpur',23.2333,90.6333),
  ('chattogram','chattogram','চট্টগ্রাম','Chattogram',22.3569,91.7832),
  ('chattogram','cumilla','কুমিল্লা','Cumilla',23.4607,91.1809),
  ('chattogram','coxs-bazar','কক্সবাজার','Cox''s Bazar',21.9162,92.1519),
  ('chattogram','feni','ফেনী','Feni',23.0159,91.3976),
  ('chattogram','khagrachhari','খাগড়াছড়ি','Khagrachhari',23.1193,91.9847),
  ('chattogram','lakshmipur','লক্ষ্মীপুর','Lakshmipur',22.9447,90.8282),
  ('chattogram','noakhali','নোয়াখালী','Noakhali',22.8696,91.0995),
  ('chattogram','rangamati','রাঙ্গামাটি','Rangamati',22.7324,92.2985),
  -- খুলনা বিভাগ (10)
  ('khulna','bagerhat','বাগেরহাট','Bagerhat',22.6516,89.7859),
  ('khulna','chuadanga','চুয়াডাঙ্গা','Chuadanga',23.6401,88.8418),
  ('khulna','jashore','যশোর','Jashore',23.1634,89.2182),
  ('khulna','jhenaidah','ঝিনাইদহ','Jhenaidah',23.5448,89.1726),
  ('khulna','khulna','খুলনা','Khulna',22.8456,89.5403),
  ('khulna','kushtia','কুষ্টিয়া','Kushtia',23.9013,89.1205),
  ('khulna','magura','মাগুরা','Magura',23.4873,89.4198),
  ('khulna','meherpur','মেহেরপুর','Meherpur',23.7623,88.6318),
  ('khulna','narail','নড়াইল','Narail',23.1725,89.5127),
  ('khulna','satkhira','সাতক্ষীরা','Satkhira',22.7185,89.0705),
  -- রাজশাহী বিভাগ (8)
  ('rajshahi','bogura','বগুড়া','Bogura',24.8465,89.3770),
  ('rajshahi','joypurhat','জয়পুরহাট','Joypurhat',25.0968,89.0227),
  ('rajshahi','naogaon','নওগাঁ','Naogaon',24.7936,88.9318),
  ('rajshahi','natore','নাটোর','Natore',24.4206,88.9853),
  ('rajshahi','chapai-nawabganj','চাঁপাইনবাবগঞ্জ','Chapai Nawabganj',24.5965,88.2775),
  ('rajshahi','pabna','পাবনা','Pabna',24.0064,89.2372),
  ('rajshahi','rajshahi','রাজশাহী','Rajshahi',24.3745,88.6042),
  ('rajshahi','sirajganj','সিরাজগঞ্জ','Sirajganj',24.4533,89.7007),
  -- বরিশাল বিভাগ (6)
  ('barishal','barguna','বরগুনা','Barguna',22.0953,90.1121),
  ('barishal','barishal','বরিশাল','Barishal',22.7010,90.3535),
  ('barishal','bhola','ভোলা','Bhola',22.6859,90.6482),
  ('barishal','jhalokati','ঝালকাঠি','Jhalokati',22.6406,90.1987),
  ('barishal','patuakhali','পটুয়াখালী','Patuakhali',22.3596,90.3299),
  ('barishal','pirojpur','পিরোজপুর','Pirojpur',22.5791,89.9759),
  -- সিলেট বিভাগ (4)
  ('sylhet','habiganj','হবিগঞ্জ','Habiganj',24.3745,91.4155),
  ('sylhet','moulvibazar','মৌলভীবাজার','Moulvibazar',24.4829,91.7774),
  ('sylhet','sunamganj','সুনামগঞ্জ','Sunamganj',25.0658,91.3950),
  ('sylhet','sylhet','সিলেট','Sylhet',24.9045,91.8696),
  -- রংপুর বিভাগ (8)
  ('rangpur','dinajpur','দিনাজপুর','Dinajpur',25.6279,88.6332),
  ('rangpur','gaibandha','গাইবান্ধা','Gaibandha',25.3288,89.5280),
  ('rangpur','kurigram','কুড়িগ্রাম','Kurigram',25.8054,89.6362),
  ('rangpur','lalmonirhat','লালমনিরহাট','Lalmonirhat',25.9923,89.2847),
  ('rangpur','nilphamari','নীলফামারী','Nilphamari',25.9318,88.8560),
  ('rangpur','panchagarh','পঞ্চগড়','Panchagarh',26.3411,88.5542),
  ('rangpur','rangpur','রংপুর','Rangpur',25.7439,89.2752),
  ('rangpur','thakurgaon','ঠাকুরগাঁও','Thakurgaon',26.0337,88.4668),
  -- ময়মনসিংহ বিভাগ (4)
  ('mymensingh','jamalpur','জামালপুর','Jamalpur',24.9375,89.9378),
  ('mymensingh','mymensingh','ময়মনসিংহ','Mymensingh',24.7471,90.4203),
  ('mymensingh','netrokona','নেত্রকোণা','Netrokona',24.8709,90.7279),
  ('mymensingh','sherpur','শেরপুর','Sherpur',25.0205,90.0153)
) as v(division_slug, slug, name_bn, name_en, lat, lng)
join public.divisions d on d.slug = v.division_slug
on conflict (slug) do nothing;


-- ---------------------------------------------------------------------
-- 8. Seed: নমুনা উপজেলা (sample upazilas — বিভাগীয় শহরের জেলাগুলো)
--    বাকি উপজেলা পরে admin panel / আলাদা import দিয়ে যোগ হবে।
--    Remaining upazilas are added later via admin panel / import.
-- ---------------------------------------------------------------------
insert into public.upazilas (district_id, slug, name_bn, name_en, lat, lng)
select di.id, v.slug, v.name_bn, v.name_en, v.lat, v.lng
from (values
  ('dhaka','savar','সাভার','Savar',23.8583,90.2667),
  ('dhaka','keraniganj','কেরানীগঞ্জ','Keraniganj',23.6570,90.3600),
  ('dhaka','dhamrai','ধামরাই','Dhamrai',23.9158,90.2158),
  ('dhaka','nawabganj-dhaka','নবাবগঞ্জ','Nawabganj',23.6640,90.1750),
  ('dhaka','dohar','দোহার','Dohar',23.6050,90.1500),
  ('chattogram','patiya','পটিয়া','Patiya',22.3000,91.9833),
  ('chattogram','hathazari','হাটহাজারী','Hathazari',22.5083,91.8083),
  ('chattogram','sitakunda','সীতাকুণ্ড','Sitakunda',22.6167,91.6667),
  ('chattogram','mirsharai','মীরসরাই','Mirsharai',22.7833,91.5833),
  ('chattogram','raozan','রাউজান','Raozan',22.5333,91.9333),
  ('khulna','dumuria','ডুমুরিয়া','Dumuria',22.8097,89.4219),
  ('khulna','batiaghata','বটিয়াঘাটা','Batiaghata',22.7167,89.5167),
  ('khulna','rupsha','রূপসা','Rupsha',22.8000,89.6000),
  ('khulna','terokhada','তেরখাদা','Terokhada',22.9500,89.6167),
  ('rajshahi','paba','পবা','Paba',24.4333,88.5833),
  ('rajshahi','godagari','গোদাগাড়ী','Godagari',24.4667,88.3333),
  ('rajshahi','tanore','তানোর','Tanore',24.6167,88.5667),
  ('rajshahi','charghat','চারঘাট','Charghat',24.2667,88.7667),
  ('barishal','bakerganj','বাকেরগঞ্জ','Bakerganj',22.5333,90.3333),
  ('barishal','babuganj','বাবুগঞ্জ','Babuganj',22.8000,90.3167),
  ('barishal','wazirpur','উজিরপুর','Wazirpur',22.8167,90.2333),
  ('barishal','banaripara','বানারীপাড়া','Banaripara',22.8167,90.1667),
  ('sylhet','beanibazar','বিয়ানীবাজার','Beanibazar',24.8167,92.1500),
  ('sylhet','golapganj','গোলাপগঞ্জ','Golapganj',24.8667,92.0167),
  ('sylhet','fenchuganj','ফেঞ্চুগঞ্জ','Fenchuganj',24.7167,91.9333),
  ('sylhet','balaganj','বালাগঞ্জ','Balaganj',24.6333,91.8000),
  ('rangpur','rangpur-sadar','রংপুর সদর','Rangpur Sadar',25.7439,89.2752),
  ('rangpur','gangachara','গংগাচড়া','Gangachara',25.8500,89.2167),
  ('rangpur','kaunia','কাউনিয়া','Kaunia',25.7667,89.4500),
  ('rangpur','mithapukur','মিঠাপুকুর','Mithapukur',25.5833,89.2667),
  ('mymensingh','trishal','ত্রিশাল','Trishal',24.5833,90.3833),
  ('mymensingh','bhaluka','ভালুকা','Bhaluka',24.4167,90.3833),
  ('mymensingh','muktagacha','মুক্তাগাছা','Muktagacha',24.7667,90.2500),
  ('mymensingh','phulpur','ফুলপুর','Phulpur',24.9500,90.3667)
) as v(district_slug, slug, name_bn, name_en, lat, lng)
join public.districts di on di.slug = v.district_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 9. Seed: নমুনা থানা (sample thanas)
--    metropolitan = মেট্রোপলিটন এলাকার থানা, police = সাধারণ থানা
-- ---------------------------------------------------------------------
insert into public.thanas (district_id, slug, name_bn, name_en, kind, lat, lng)
select di.id, v.slug, v.name_bn, v.name_en, v.kind, v.lat, v.lng
from (values
  ('dhaka','dhanmondi','ধানমন্ডি','Dhanmondi','metropolitan',23.7461,90.3742),
  ('dhaka','mirpur','মিরপুর','Mirpur','metropolitan',23.8223,90.3654),
  ('dhaka','uttara','উত্তরা','Uttara','metropolitan',23.8759,90.3795),
  ('dhaka','motijheel','মতিঝিল','Motijheel','metropolitan',23.7330,90.4172),
  ('dhaka','gulshan','গুলশান','Gulshan','metropolitan',23.7808,90.4142),
  ('dhaka','savar-thana','সাভার থানা','Savar','police',23.8583,90.2667),
  ('dhaka','keraniganj-thana','কেরানীগঞ্জ থানা','Keraniganj','police',23.6570,90.3600),
  ('chattogram','kotwali-chattogram','কোতোয়ালী','Kotwali','metropolitan',22.3350,91.8340),
  ('chattogram','pahartali','পাহাড়তলী','Pahartali','metropolitan',22.3600,91.7900),
  ('chattogram','panchlaish','পাঁচলাইশ','Panchlaish','metropolitan',22.3700,91.8200),
  ('khulna','sonadanga','সোনাডাঙ্গা','Sonadanga','metropolitan',22.8200,89.5400),
  ('khulna','khalishpur','খালিশপুর','Khalishpur','metropolitan',22.8500,89.5300),
  ('rajshahi','boalia','বোয়ালিয়া','Boalia','metropolitan',24.3700,88.5900),
  ('rajshahi','rajpara','রাজপাড়া','Rajpara','metropolitan',24.3800,88.5600),
  ('barishal','kotwali-barishal','কোতোয়ালী','Kotwali','metropolitan',22.7000,90.3600),
  ('sylhet','kotwali-sylhet','কোতোয়ালী','Kotwali','metropolitan',24.9000,91.8700),
  ('rangpur','kotwali-rangpur','কোতোয়ালী','Kotwali','metropolitan',25.7500,89.2500),
  ('mymensingh','kotwali-mymensingh','কোতোয়ালী','Kotwali','metropolitan',24.7600,90.4100)
) as v(district_slug, slug, name_bn, name_en, kind, lat, lng)
join public.districts di on di.slug = v.district_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 10. Seed: Demo concepts + variants (is_demo = true)
--     ⚠️ এগুলো শুধু উদাহরণ — আসল recording না, site যেন খালি না দেখায়।
--        Live করার আগে মুছে ফেলতে চাইলে ফাইলের একদম শেষের commented
--        delete statement-এর comment তুলে Run করুন, অথবা admin panel
--        থেকে মুছুন।
--     ⚠️ Examples only — NOT real recordings. Remove before launch
--        (commented delete at the very end, or via the admin panel).
-- ---------------------------------------------------------------------
insert into public.concepts (slug, title_bn, title_en, meaning_bn, meaning_en, category, status, is_demo) values
  ('pani',   'পানি',   'Water',   'খাওয়ার পানি',          'Drinking water', 'প্রকৃতি',  'approved', true),
  ('ma',     'মা',     'Mother',  'মা / আম্মা',            'Mother',         'পরিবার',   'approved', true),
  ('bhat',   'ভাত',    'Cooked rice', 'রান্না করা চাল',    'Cooked rice',    'খাবার',    'approved', true),
  ('bazar',  'বাজার',  'Market',  'কেনাকাটার জায়গা',      'Marketplace',    'দৈনন্দিন', 'approved', true),
  ('brishti','বৃষ্টি', 'Rain',    'আকাশ থেকে পড়া পানি',   'Rain',           'প্রকৃতি',  'approved', true),
  ('nodi',   'নদী',    'River',   'বড় জলধারা',            'River',          'প্রকৃতি',  'approved', true),
  ('sokal',  'সকাল',   'Morning', 'দিনের শুরু',            'Morning',        'সময়',     'approved', true),
  ('bondhu', 'বন্ধু',  'Friend',  'সঙ্গী / মিত্র',         'Friend',         'মানুষ',    'approved', true)
on conflict (slug) do nothing;

-- Demo variants: কোন জেলায় কীভাবে বলা হয় (উদাহরণ, যাচাই করা তথ্য নয়)
insert into public.variants
  (concept_id, word_bn, pronunciation, note_bn, level, district_id, status, is_demo)
select c.id, v.word_bn, v.pronunciation, v.note_bn, 'district', di.id, 'approved', true
from (values
  ('pani','পানি','pani','ঢাকায় সাধারণত এভাবেই বলা হয় (demo)','dhaka'),
  ('pani','ফানি','phani','চট্টগ্রামে প-এর বদলে ফ শোনা যায় (demo)','chattogram'),
  ('pani','ফানি','phani','সিলেটেও ফানি বলা হয় (demo)','sylhet'),
  ('ma','আম্মা','amma','অনেক পরিবারে মাকে আম্মা ডাকা হয় (demo)','dhaka'),
  ('ma','মাই','mai','রংপুর অঞ্চলে মাই ডাক শোনা যায় (demo)','rangpur'),
  ('bhat','ভাত','bhat','সারা দেশে প্রচলিত (demo)','khulna'),
  ('bazar','বাজার','bazar','সাপ্তাহিক হাট-বাজার (demo)','rajshahi'),
  ('brishti','বৃষ্টি','brishti','বর্ষায় বেশি শোনা যায় (demo)','barishal'),
  ('nodi','নদী','nodi','ভোলা নদীর দেশ (demo)','bhola'),
  ('sokal','সকাল','sokal','ভোরবেলা (demo)','mymensingh'),
  ('bondhu','বন্ধু','bondhu','সঙ্গী (demo)','cumilla')
) as v(concept_slug, word_bn, pronunciation, note_bn, district_slug)
join public.concepts  c  on c.slug  = v.concept_slug
join public.districts di on di.slug = v.district_slug
where not exists (
  select 1 from public.variants x
  where x.concept_id = c.id and x.word_bn = v.word_bn
    and x.district_id = di.id and x.is_demo = true
);

-- ---------------------------------------------------------------------
-- 11. Seed: Site settings (একটাই row)
-- ---------------------------------------------------------------------
insert into public.site_settings
  (id, site_name_bn, site_name_en, tagline_bn, announcement_bn,
   maintenance_mode, feature_flags, social_links)
values (
  1,
  'হারানো শব্দ',
  'Harano Shobdo',
  'বাংলাদেশের মুখের ভাষার জীবন্ত আর্কাইভ — দাদা-দাদির কণ্ঠে',
  null,
  false,
  '{"era_slider": true, "chorus": true, "district_game": true,
    "family_vault": true, "indigenous_languages": true,
    "ar": false, "ai_features": false}'::jsonb,
  '{}'::jsonb
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 12. Demo data মোছা (ঐচ্ছিক) — live করার আগে চাইলে নিচের লাইনগুলোর
--     comment (--) তুলে আলাদা করে Run করুন। এখন Run হবে না।
--     Optional: uncomment + run separately to remove ALL demo data.
-- ---------------------------------------------------------------------
-- delete from public.recordings where is_demo = true;
-- delete from public.variants   where is_demo = true;
-- delete from public.concepts   where is_demo = true;
-- delete from public.capsules   where is_demo = true;
-- delete from public.family_vaults where is_demo = true;


-- ---------------------------------------------------------------------
-- 14. Google login + প্রোফাইল + leaderboard (idempotent — আবার চালালেও নিরাপদ)
--     Google sign-in শুধু leaderboard-এ নাম/পয়েন্ট save করার জন্য।
--     Login ছাড়াও সবাই সব দেখতে/শুনতে/রেকর্ড/ভোট/খেলতে পারবে —
--     শুধু সেগুলো কারো নামে save হবে না।
--     চালু করতে: Supabase Dashboard → Authentication → Providers → Google
--     (README-তে ধাপে ধাপে দেওয়া আছে)।
-- ---------------------------------------------------------------------
alter table public.profiles add column if not exists avatar_url    text;
alter table public.profiles add column if not exists district_slug text;
alter table public.profiles add column if not exists bio           text;
alter table public.profiles add column if not exists points        int not null default 0;
alter table public.profiles add column if not exists game_best     int not null default 0;

alter table public.recordings add column if not exists user_id        uuid references auth.users(id) on delete set null;
alter table public.recordings add column if not exists age_group      text;
alter table public.recordings add column if not exists gender         text;
alter table public.recordings add column if not exists occupation     text;
alter table public.recordings add column if not exists generation     text;
alter table public.recordings add column if not exists delete_code_hash text;
create index if not exists idx_recordings_user on public.recordings(user_id);

alter table public.votes add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_votes_user on public.votes(user_id);
alter table public.variants add column if not exists created_by uuid;

create table if not exists public.game_scores (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  score      int not null check (score >= 0),
  created_at timestamptz not null default now()
);
create index if not exists idx_game_scores_user on public.game_scores(user_id);
alter table public.game_scores enable row level security;
drop policy if exists game_scores_own_read on public.game_scores;
create policy game_scores_own_read on public.game_scores
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists game_scores_admin_all on public.game_scores;
create policy game_scores_admin_all on public.game_scores
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Google থেকে নাম/ছবি নিয়ে profile বানানো (আগের trigger-এর উন্নত রূপ)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name',
             new.raw_user_meta_data ->> 'name',
             new.raw_user_meta_data ->> 'display_name',
             split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url',
             new.raw_user_meta_data ->> 'picture'),
    'user'
  )
  on conflict (id) do update
    set avatar_url   = coalesce(public.profiles.avatar_url, excluded.avatar_url),
        display_name = coalesce(public.profiles.display_name, excluded.display_name);
  return new;
end;
$$;
-- আগে থেকে থাকা user-দের profile-এ Google-এর নাম/ছবি বসানো:
update public.profiles p
set display_name = coalesce(p.display_name, u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
    avatar_url   = coalesce(p.avatar_url, u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
from auth.users u
where u.id = p.id;

-- Leaderboard-এর জন্য profile সবার পড়া যাবে (নাম/ছবি/জেলা/পয়েন্ট);
-- নিজেরটা নিজে edit করা যাবে, কিন্তু role/points নিজে বদলানো যাবে না।
drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read on public.profiles
  for select to anon, authenticated using (true);
drop policy if exists profiles_own_update on public.profiles;
create policy profiles_own_update on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and auth.uid() is not null then
    new.role := old.role;
    new.points := old.points;
    new.game_best := old.game_best;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists protect_profile_fields on public.profiles;
create trigger protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ---------------------------------------------------------------------
-- 15. ডেমো কণ্ঠ seed — Supabase connect করার পরেও শোনা যাবে।
--     is_demo = true, status = 'approved', transcript-এ শব্দটা থাকে
--     (app ডেমো উচ্চারণে শোনায়)। Admin panel (/foisal) থেকে
--     "সব ডেমো মুছে ফেলুন" দিয়ে একসাথে, বা একটা একটা করে মোছা যায়।
-- ---------------------------------------------------------------------
insert into public.recordings
  (variant_id, concept_id, district_id, voice_type, speaker_name,
   age_group, gender, occupation, generation, transcript_bn,
   consent, status, is_demo, session_id, vote_count)
select v.id, v.concept_id, v.district_id,
       case when row_number() over (order by v.word_bn) % 2 = 1 then 'dada'::public.voice_type
            else 'dadi'::public.voice_type end,
       case when row_number() over (order by v.word_bn) % 2 = 1
            then 'ডেমো দাদা (' || di.name_bn || ')' else 'ডেমো দাদি (' || di.name_bn || ')' end,
       'elder',
       case when row_number() over (order by v.word_bn) % 2 = 1 then 'male' else 'female' end,
       'কৃষক', 'grandparent', v.word_bn,
       true, 'approved', true, 'demo-seed', 5
from public.variants v
join public.districts di on di.id = v.district_id
where v.is_demo = true
  and not exists (
    select 1 from public.recordings r
    where r.variant_id = v.id and r.is_demo = true
  );

-- ---------------------------------------------------------------------
-- 13. সফলতার চিহ্ন / Success marker
-- ---------------------------------------------------------------------
select 'FULL SETUP DONE' as result,
       (select count(*) from public.divisions) as divisions,
       (select count(*) from public.districts) as districts,
       (select count(*) from public.concepts  where is_demo) as demo_concepts,
       (select count(*) from public.recordings where is_demo) as demo_voices,
       (select count(*) from public.profiles) as profiles;
-- উপরে divisions = 8 আর districts = 64 দেখলেই বুঝবেন সব ঠিক আছে ✅
-- divisions = 8 and districts = 64 means everything is correct ✅

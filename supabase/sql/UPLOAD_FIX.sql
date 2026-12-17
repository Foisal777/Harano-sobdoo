-- ═══════════════════════════════════════════════════════════════════
-- UPLOAD FIX — আপলোড সংরক্ষণ ও প্রদর্শনের জন্য ছোট আপডেট
-- যদি আপনি আগে FULL_SETUP_ONE_FILE.sql চালিয়ে থাকেন, শুধু এই ফাইলটি
-- Supabase SQL Editor-এ একবার চালান। সবটি idempotent — বারবার চালালেও সমস্যা নেই।
-- ═══════════════════════════════════════════════════════════════════

-- ১) ইউজার নিজের রেকর্ডিং (pending সহ) পড়তে পারবে — প্রোফাইল "আমার কণ্ঠ"
--    (আগে শুধু approved দৃশ্যমান ছিল, ফলে নতুন জমা তালিকায় আসত না)
drop policy if exists recordings_own_read on public.recordings;
create policy recordings_own_read on public.recordings
  for select to authenticated using (user_id = auth.uid());

-- ২) অডিও সংরক্ষণের পাবলিক বাকেট (service_role দিয়ে upload হয়, পাঠা পাবলিক URL থেকে)
insert into storage.buckets (id, name, public)
values ('recordings', 'recordings', true)
on conflict (id) do nothing;

-- ৩) পাবলিক রিড — যেকোনো ভিজিটর অডিও শুনতে পারবে
drop policy if exists "recordings public read" on storage.objects;
create policy "recordings public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'recordings');

-- ৪) service_role না থাকলেও ভিজিটর/লগইন-করা ইউজার ছোট অডিও জমা দিতে পারবে
--    (সাইট লগইন-ছাড়াই কণ্ঠ নেয় — storage-ও সেই নীতির সাথে সামঞ্জস্যপূর্ণ)
drop policy if exists "recordings upload" on storage.objects;
create policy "recordings upload" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = 'voices'
    and (coalesce((metadata->>'size')::bigint, 0) <= 8388608) -- 8 MB (route-এর MAX এর সাথে মিল)
  );

-- শেষ হলে নিচের বার্তা দেখা যাবে:
select 'UPLOAD FIX DONE' as result;

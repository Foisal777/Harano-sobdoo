# কৃতজ্ঞতা ও License / Credits & Licenses

হারানো শব্দ (Harano Shobdo) যেসব বাইরের data, font আর service ব্যবহার করে (বা ভবিষ্যতে ব্যবহারের জন্য রাখা আছে), তাদের কৃতজ্ঞতা ও license এখানে। কোনোটার license শর্ত ভাঙা যাবে না — বিশেষ করে attribution (কৃতিত্ব দেওয়া) যেখানে বাধ্যতামূলক।

Credits and licenses for external data, fonts, and services used (or reserved for future use) by Harano Shobdo. Attribution requirements below must be kept.

---

## Map boundaries / মানচিত্রের সীমানা

### geoBoundaries
- বাংলাদেশের ৬৪ জেলার আসল সীমানা polygon (ADM2 / district) — site-এর map (`components/BdMap.tsx`) এই data দিয়েই আঁকা। সরলীকৃত data রাখা আছে `lib/district-boundaries.ts`-এ।
- উৎস: geoBoundaries gbOpen, Bangladesh ADM2 — https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM2/ (মূল data: Bangladesh Bureau of Statistics (BBS) / OCHA ROAP, HDX দিয়ে)।
- License: **CC BY 3.0 IGO** (Creative Commons Attribution 3.0 Intergovernmental Organisations) — ব্যবহার ও বদলানো যাবে, তবে **কৃতিত্ব দেওয়া বাধ্যতামূলক**।
- Attribution (map-এর নিচে দেখানো হয়): "জেলার সীমানা: geoBoundaries gbOpen ADM2 (উৎস: BBS / OCHA ROAP), CC BY 3.0 IGO — সরলীকৃত"। এই লাইন সরানো যাবে না।
- বদল (changes made): shared border একবার করে Douglas-Peucker (0.004°) সরলীকরণ যাতে পাশাপাশি জেলা ঠিকমতো মেলে, coordinate 4 decimal-এ round, আর 0.0003 deg² (~3.4 km²)-এর ছোট দ্বীপ/চর ring বাদ।

### BBS / OCHA (HDX) boundaries
- Bangladesh Bureau of Statistics (BBS) ও OCHA ROAP-র প্রকাশিত প্রশাসনিক সীমানাই উপরের geoBoundaries ADM2 data-র মূল উৎস (Humanitarian Data Exchange / HDX dataset: administrative-boundaries-of-bangladesh-as-of-2015)।
- License: সাধারণত **CC BY** (HDX-এর প্রতিটা dataset-এর নিজের license পেজ দেখে নিতে হবে — dataset ভেদে শর্ত বদলাতে পারে)।
- Attribution: "Administrative boundaries: Bangladesh Bureau of Statistics (BBS) / OCHA, via HDX."
- ⚠️ ব্যবহারের আগে নির্দিষ্ট dataset-এর license শর্ত আবার যাচাই করুন; সরকারি সীমানা data-তে নাম/সীমানা নিয়ে সংবেদনশীলতা থাকতে পারে।

## জায়গার নাম / Place names

### bangladesh-geocode
- বিভাগ/জেলা/উপজেলার নামের তালিকা যাচাইয়ের সূত্র হিসেবে ব্যবহৃত open-source dataset (বাংলা + English নাম)।
- License: প্রকল্পের repository-তে দেওয়া license অনুযায়ী (ব্যবহারের আগে repo-র LICENSE ফাইল দেখে নিন)।
- Note: এই project-এর SQL seed-এ ৮ বিভাগ ও ৬৪ জেলার নাম standard সরকারি নাম অনুযায়ী হাতে সাজানো; lat/lng আনুমানিক কেন্দ্রবিন্দু (approximate centroids), জরিপ-মানের নির্ভুল নয়।

## আবহাওয়া / Weather

### Open-Meteo
- জেলার আবহাওয়া: https://open-meteo.com — API key লাগে না।
- License note: Open-Meteo-র free API **non-commercial ব্যবহারের জন্য free**, data **CC BY 4.0**-এর আওতায় attribution চায়।
- Attribution: "Weather data by Open-Meteo.com" — আবহাওয়া দেখানো জায়গায় এই কৃতিত্ব রাখুন।
- ⚠️ Site থেকে আয় শুরু হলে (commercial হলে) Open-Meteo-র paid plan লাগতে পারে — তখন তাদের pricing/terms আবার দেখে নিন।

## Font / ফন্ট

### Hind Siliguri
- বাংলা UI font। Google Fonts থেকে।
- License: **SIL Open Font License 1.1 (OFL)** — free ব্যবহার, embedding ও বিতরণ যাবে; font নিজে বিক্রি করা যাবে না।

### Noto Serif Bengali
- বাংলা serif/শিরোনাম font। Google Fonts (Noto project) থেকে।
- License: **SIL Open Font License 1.1 (OFL)** — একই শর্ত।

## ছবি ও artwork / Images & artwork

- Site-এর উঠোন, দাদা-দাদি চরিত্র ও সাজসজ্জা **procedural artwork** — code দিয়ে বানানো (SVG/CSS), কোনো stock photo ব্যবহার করা হয়নি।
- তাই stock photo-র license ঝামেলা নেই। ভবিষ্যতে বাইরের ছবি যোগ করলে তার license এখানে লিখে রাখুন।
- Demo শব্দ/কণ্ঠ কৃত্রিম উদাহরণ (`is_demo=true` চিহ্নিত) — কোনো আসল মানুষের রেকর্ডিং demo হিসেবে ব্যবহার করা হয়নি। আসল রেকর্ডিং শুধু বক্তার অনুমতি (consent) নিয়েই প্রকাশ পাবে।

## Service / সেবা

| Service | কাজ | শর্তের সারাংশ |
|---|---|---|
| Supabase | Database + auth | Free tier; ১ সপ্তাহ অব্যবহারে free project pause হতে পারে |
| Cloudflare R2 | Audio storage | Free tier ১০ GB; egress free |
| Cloudflare Turnstile | Spam protection | Free |
| Vercel | Hosting | Hobby free tier (ব্যক্তিগত ব্যবহার) |

---

*শেষ হালনাগাদ: project তৈরির সময়। নতুন বাইরের data/font/ছবি যোগ হলেই এই ফাইলে তার license লিখে রাখুন।*
*Last updated at project creation. Add an entry here whenever new external data, fonts, or images are introduced.*

**FS Foisal Studios** 🇧🇩

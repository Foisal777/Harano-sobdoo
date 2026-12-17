# হারানো শব্দ — অগ্রগতি / Progress

Spec-এর ১০টা phase-এর অবস্থা। দুই ধরনের "done" আছে, গুলিয়ে ফেলবেন না:

- ✅ **In-app done** — code-এ বানানো আছে, demo mode-এ (কোনো account ছাড়াই) দেখা ও ব্যবহার করা যায়।
- 🔑 **Needs external accounts** — code তৈরি, কিন্তু সত্যিকারের live হতে আপনার নিজের Supabase / Cloudflare R2 / Turnstile / Vercel account-এ key বসিয়ে যাচাই করতে হবে। Muse আপনার account-এ ঢুকে এগুলো যাচাই করতে পারেনি — তাই এগুলোকে "live-verified" বলা যাবে না যতক্ষণ না আপনি নিজে test করে দেখছেন।

There are two kinds of "done": ✅ in-app done (works in demo mode, no accounts) and 🔑 needs external accounts (code ready, but only truly live after you add your own keys and test — not live-verified until you do).

---

## Phase অনুযায়ী অবস্থা / Phase by phase

### Phase 1 — ভিত্তি ও এলাকা (Foundation & geography) ✅
- Next.js app-এর কাঠামো, Bangla-first UI, Hind Siliguri / Noto Serif Bengali font
- ৮ বিভাগ / ৬৪ জেলা (বাংলা + English নাম, lat/lng), উপজেলা ও থানা (metropolitan/police আলাদা)
- Supabase-এর জন্য এক ফাইলের SQL: `supabase/sql/FULL_SETUP_ONE_FILE.sql`
- 🔑 বাকি: আপনার Supabase project-এ SQL Run করে `FULL SETUP DONE` দেখা

### Phase 2 — ধারণা, রূপ, কণ্ঠ (Concepts, variants, voices) ✅
- Concept → variant (যেকোনো level-এ: জেলা/উপজেলা/থানা/ইউনিয়ন/গ্রাম/সারা দেশ) → সীমাহীন recording
- Demo শব্দ/রূপ `is_demo=true` চিহ্নিত, admin থেকে মোছা যায়
- 🔑 বাকি: live database-এ আসল শব্দ যোগ করা শুরু করা

### Phase 3 — রেকর্ডিং (Recording) ✅ / 🔑
- দাদার কণ্ঠ / দাদির কণ্ঠ কার্ড বাছা বাধ্যতামূলক, তারপরই রেকর্ড
- Visitor login ছাড়াই রেকর্ড জমা দিতে পারে; অনুমতি (consent) ছাড়া submit হয় না
- 🔑 বাকি: আসল ফোনে (HTTPS live URL-এ) mic test — sandbox-এ আসল শব্দ শোনা যায়নি, তাই আপনার ফোনে একবার রেকর্ড করে শুনে যাচাই করা জরুরি
- 🔑 বাকি: audio Cloudflare R2-তে ওঠা যাচাই (R2 key বসানোর পর)

### Phase 4 — Admin ও moderation ✅ / 🔑
- Admin শুধু `/foisal`-এ, `/admin` 404, public পেজে কোনো admin link নেই
- Pending recording approve/reject, report দেখা, demo data মোছা, site settings
- 🔑 বাকি: Supabase Authentication-এ নিজের admin user বানিয়ে একটা UPDATE দিয়ে `role='admin'` করা (README-তে ধাপে ধাপে আছে), তারপর `/foisal`-এ login test

### Phase 5 — Map ও আবহাওয়া (Map & weather) ✅
- আসল ৬৪ জেলার সীমানা polygon দিয়ে choropleth map (geoBoundaries gbOpen ADM2, উৎস BBS/OCHA ROAP, CC BY 3.0 IGO — CREDITS.md দেখুন); কণ্ঠ বেশি হলে জেলার রং গাঢ়, নীরব জেলা অন্ধকার
- Open-Meteo থেকে জেলার আবহাওয়া (key লাগে না)

### Phase 6 — উঠোন, যুগ, তুলনা, কোরাস (Courtyard, era, compare, chorus) ✅
- দাদা-দাদি চরিত্রসহ উঠোন দৃশ্য, lip-sync
- Era slider: ১৯৫২ / ১৯৭১ / আজ / ২১০০
- দুই জেলার উচ্চারণ তুলনা (compare), অনেক কণ্ঠ একসাথে (chorus)
- "এটাই বলি" ভোট (এক session এক recording-এ একবার)

### Phase 7 — খেলা ও লিডারবোর্ড (Game & leaderboards) ✅
- জেলা অনুমান খেলা (শব্দ/কণ্ঠ শুনে জেলা বলা)
- Leaderboard: কোন জেলা/শব্দে সবচেয়ে বেশি কণ্ঠ ও ভোট
- 🔑 বাকি: live data জমলে leaderboard আসল সংখ্যা দেখাবে; demo mode-এ উদাহরণ সংখ্যা

### Phase 8 — পরিবারের ভল্ট ও টাইম ক্যাপসুল (Family vault & capsule) ✅ / 🔑
- পরিবারের private vault, ভবিষ্যতের তারিখে খোলার capsule
- Database-এ vault/capsule-এর কোনো public read নেই (RLS দিয়ে বন্ধ)
- 🔑 বাকি: live-এ access code দিয়ে খোলা ও unlock তারিখের আচরণ নিজে test করা

### Phase 9 — আদিবাসী ভাষা (Indigenous languages) ✅
- আলাদা section; demo/উদাহরণ content চিহ্নিত
- বাকি: ওই ভাষার আসল বক্তাদের অনুমতি নিয়ে আসল রেকর্ডিং যোগ করা — এটা মানুষের কাজ, code-এর না

### Phase 10 — Live করা ও polish (Launch & polish) 🔑
- Footer social icon + FS Foisal Studios credit ✅
- AR / AI feature: flag-off placeholder (site_settings-এর feature_flags-এ বন্ধ রাখা) — চালু করা হয়নি, মিথ্যা দাবি করা হচ্ছে না
- 🔑 বাকি (আপনার হাতে): Supabase SQL Run → admin বানানো → R2 + Turnstile key → Vercel deploy → ফোনে mic test → demo data মোছা

---

## এরপর কীভাবে এগোবেন / How to continue

ঠিক এই ক্রমে করুন, একটা শেষ করে পরেরটা:

1. **Supabase:** README-র ধাপে SQL Run করুন → `FULL SETUP DONE` + divisions 8 / districts 64 দেখুন।
2. **Admin:** Authentication-এ user বানান → UPDATE চালান → `ADMIN DONE` দেখুন।
3. **Key বসান:** `.env.local`-এ Supabase key বসিয়ে `npm run dev` আবার চালান → `/foisal`-এ login test করুন।
4. **R2 + Turnstile:** README-র ধাপে bucket ও widget বানিয়ে key বসান।
5. **Vercel deploy:** README-র ধাপে deploy করুন, সব env variable Vercel-এও দিন।
6. **ফোনে test:** Live HTTPS URL ফোনের Chrome/Safari-তে খুলুন (Facebook-এর ভেতরের browser না) → একটা রেকর্ড করে শুনুন → admin panel-এ approve করে দেখুন সবার পেজে আসে কিনা।
7. **Demo মোছা:** সব ঠিক থাকলে SQL ফাইলের শেষের commented delete চালিয়ে demo data মুছুন।
8. **আসল সংগ্রহ শুরু:** পরিবার/এলাকার দাদা-দাদিদের কণ্ঠ রেকর্ড করা শুরু করুন — এটাই আসল কাজ। 🇧🇩

কোনো ধাপে আটকালে error-এর লেখা বা screenshot Muse-কে পাঠান; কোন ধাপে আছেন সেটা বললেই হবে।

### Professional upgrade pass (2026-12-17) ✅
- Design system: tokens, refined cards/buttons/chips/inputs, focus rings, toasts, skeleton loading, empty states, sticky header with active nav, mobile bottom navigation, refined footer
- Home: live stats, division quick entry, endangered carousel, trending voices, how-it-works, recent feed, dark-district first-voice CTA
- Discovery: search suggestions + type filters, concept sort/generation sections/chorus highlight/share, district rank/weather/banyan progress/top words, compare swap + listen-both
- Voice cards: waveform, play/pause, speed, vote animation + toast, share
- Recording studio: step indicator + recording timer on light panel; courtyard: karaoke subtitle + voice queue position
- Game: 10 rounds, streak bonus, best score, result screen; leaderboard podium + bars; vault PIN pad
- Admin /foisal: stat cards + division/voice-type charts (/admin still 404, no public link)
- SEO/OG metadata, PWA manifest + icon + shortcuts, skip link, reduced-motion respected
- Verified: typecheck + build pass, production routes 200, /admin 404, vote/vault APIs OK. Demo limits unchanged.

- দাদা-দাদি বড় করে সামনে (হোম হিরো + উঠান), ট্যাপে কথা বলে, মুদির দোকান ও গ্রামীণ জীবন যোগ।

### Google login + profile + leaderboard identity (2026-12-17) ✅
- Supabase Auth Google OAuth (@supabase/ssr browser+server clients, /auth/callback, sign out); header G লগইন / avatar+profile; demo mode-এ পরিষ্কার বাংলা message, ভুয়া login নয়
- /profile: নাম/জেলা/bio/avatar edit+save, পয়েন্ট, অনুমোদিত কণ্ঠ, পাওয়া ভোট, খেলার সেরা, badge, আমার কণ্ঠ; guest-এর জন্য আমন্ত্রণ, দেয়াল নেই
- Leaderboard-এ মানুষের ranking (points: কণ্ঠ/ভোট/খেলা); recordings/votes/game user_id attribution; guest সব পারবে, save হবে না
- SQL ১৪-১৫: profiles avatar/district/bio/points/game_best, Google metadata trigger, public read + own update (role/points সুরক্ষিত), game_scores, recordings/votes user_id, ডেমো কণ্ঠ seed (connect-এর পরেও শোনা যাবে)
- Admin /foisal: সব ডেমো মুছে ফেলুন + একটা একটা করে মোছা
- README: Google Cloud + Supabase provider + redirect URL ধাপে ধাপে (free)
- যাচাই বাকি: আসল Supabase+Google দিয়ে live login test (account/key লাগবে)

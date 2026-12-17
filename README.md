# হারানো শব্দ (Harano Shobdo)

> **বাংলাদেশের মুখের ভাষার জীবন্ত আর্কাইভ — দাদা-দাদির কণ্ঠে।**
> A living voice archive of how Bangladesh actually speaks, district by district, in the voices of our grandparents.

হারানো শব্দ হলো একটা Bangla-first ওয়েব অ্যাপ যেখানে বাংলাদেশের ৮ বিভাগ, ৬৪ জেলার মানুষ নিজের এলাকার শব্দ, উচ্চারণ আর দাদা-দাদির কণ্ঠ রেকর্ড করে জমা রাখতে পারে — যাতে হারিয়ে যাওয়া শব্দগুলো আর হারায় না। Visitor-এর login লাগে না — সবাই সব দেখতে/শুনতে পারবে; Google login করলে নাম leaderboard-এ save হবে। Admin panel (`/foisal`) password দিয়ে সুরক্ষিত।

Harano Shobdo is a Bangla-first web app where people across Bangladesh's 8 divisions and 64 districts record their local words, pronunciations, and their grandparents' voices — so disappearing words stop disappearing. Visitors need no login to browse/listen/record/vote/play; Google sign-in saves their name, profile and points on the leaderboard. The admin panel (`/foisal`) is password-protected.

---

## কী কী আছে / Features

- **উঠোন দৃশ্য (Courtyard scene)** — দাদা-দাদি চরিত্রসহ বাংলার উঠোন, কথা বললে ঠোঁট নড়ে (lip-sync)
- **৮ বিভাগ / ৬৪ জেলা** — উপজেলা ও থানা (metropolitan / police আলাদা করে চেনা) পর্যন্ত এলাকা বাছাই
- **ধারণা → রূপ → কণ্ঠ (Concepts → Variants → Voices)** — একই অর্থের শব্দ এলাকাভেদে যেভাবে বলা হয়, তার সীমাহীন রেকর্ডিং
- **দাদার কণ্ঠ / দাদির কণ্ঠ কার্ড** — রেকর্ড করার আগে এই কার্ড বাছতেই হবে
- **জেলার আবহাওয়া (District weather)** — Open-Meteo থেকে live আবহাওয়া
- **যুগ স্লাইডার (Era slider)** — ১৯৫২ / ১৯৭১ / আজ / ২১০০
- **"এটাই বলি" ভোট** — নিজের এলাকায় যেভাবে বলা হয় তাতে ভোট
- **তুলনা (Compare) ও কোরাস (Chorus)** — দুই জেলার উচ্চারণ পাশাপাশি, অনেক কণ্ঠ একসাথে
- **জেলা অনুমান খেলা (District-guessing game)** ও **লিডারবোর্ড (Leaderboards)**
- **Google login + প্রোফাইল (`/profile`)** — নাম/ছবি/জেলা edit করে save, পয়েন্ট ও badge; login ছাড়াও সব চলবে, শুধু save হবে না
- **পরিবারের ভল্ট ও টাইম ক্যাপসুল (Family vault / Time capsule)** — ভবিষ্যতের জন্য কণ্ঠ জমা
- **আদিবাসী ভাষা বিভাগ (Indigenous languages section)**
- **Admin panel শুধু `/foisal`-এ** — `/admin` ইচ্ছা করেই 404 দেয়, public পেজে admin-এর কোনো link নেই
- **Footer-এ social icon + FS Foisal Studios credit**
- মোবাইল, ল্যাপটপ, iOS, desktop — সব জায়গায় friendly

## Tech stack

| অংশ | প্রযুক্তি |
|---|---|
| Framework | Next.js (App Router) + React + TypeScript |
| Styling | Tailwind CSS |
| Database + Auth | Supabase (PostgreSQL + Row Level Security) |
| Audio storage | Cloudflare R2 |
| Spam protection | Cloudflare Turnstile |
| Weather | Open-Meteo (free, no key) |
| Fonts | Hind Siliguri + Noto Serif Bengali (Google Fonts) |
| Hosting | Vercel |

---

## নিজের কম্পিউটারে চালানো / Local setup

আগে যা লাগবে: [Node.js](https://nodejs.org) (LTS version) install করা। Terminal খুলে যাচাই করুন:

```bash
node -v
npm -v
```

তারপর project folder-এ গিয়ে ঠিক এই command-গুলো একে একে চালান:

```bash
cd harano-shobdo
npm install
cp .env.example .env.local
npm run dev
```

তারপর browser-এ খুলুন: **http://localhost:3000**

বন্ধ করতে terminal-এ `Ctrl + C` চাপুন।

> 💡 **Demo mode:** `.env.local`-এ কিছু না বসালেও site চলবে — তখন in-app demo data দিয়ে সব পেজ দেখা যাবে, রেকর্ডিং browser-এর ভেতরেই থাকবে। আসল database/audio চালু করতে নিচের Supabase + R2 ধাপগুলো করুন। Demo data সবসময় "demo/উদাহরণ" বলে চিহ্নিত থাকে — ওগুলো আসল রেকর্ডিং না।

---

## Environment variables (.env.local)

`.env.example` কপি করে `.env.local` বানান, তারপর মান বসান। **আসল key কখনো GitHub-এ push করবেন না** (`.env.local` ইতিমধ্যে `.gitignore`-এ আছে)।

| Variable | কী এটা / What it is | কোথায় পাবেন / Where to get it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project-এর ঠিকানা | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public key — browser-এ যাওয়া নিরাপদ, RLS দিয়ে সুরক্ষিত | Supabase → Project Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | ⚠️ সবচেয়ে শক্তিশালী key, শুধু server-এ। কাউকে দেখাবেন না, `NEXT_PUBLIC_` করবেন না | Supabase → Project Settings → API → service_role |
| `ADMIN_EMAIL` | Admin login email (`/foisal`) | নিজে ঠিক করুন; Supabase Authentication-এ এই email-এর user বানাতে হবে |
| `ADMIN_PASSWORD` | Admin password | নিজে শক্ত password দিন |
| `R2_ACCOUNT_ID` | Cloudflare account ID | Cloudflare Dashboard → R2 |
| `R2_ACCESS_KEY_ID` | R2 API token-এর key ID | Cloudflare → R2 → Manage R2 API Tokens |
| `R2_SECRET_ACCESS_KEY` | ⚠️ R2 secret — শুধু server-এ | একই জায়গায়, token বানানোর সময় একবারই দেখায় |
| `R2_BUCKET` | Audio রাখার bucket-এর নাম, যেমন `harano-shobdo-audio` | Cloudflare → R2 → Create bucket |
| `R2_PUBLIC_URL` | Bucket-এর public ঠিকানা (audio শোনার জন্য) | Bucket → Settings → Public access (R2.dev বা custom domain) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Bot/spam আটকানোর public key | Cloudflare → Turnstile → Add widget |
| `TURNSTILE_SECRET_KEY` | ⚠️ Turnstile secret — শুধু server-এ | একই widget-এর secret key |
| `NEXT_PUBLIC_SITE_URL` | Site-এর ঠিকানা | Local: `http://localhost:3000`; live হলে Vercel/domain URL |

`.env.local` বদলালে `npm run dev` বন্ধ করে আবার চালাতে হবে — নাহলে নতুন মান লোড হবে না।

---

## Supabase সেটআপ — এক ফাইলে, একবার Run / One-file SQL setup

Database-এর সবকিছু (table, security policy, ৮ বিভাগ + ৬৪ জেলা, demo শব্দ) একটাই ফাইলে আছে: **`supabase/sql/FULL_SETUP_ONE_FILE.sql`**। অনেকগুলো SQL ফাইল একে একে চালাতে হবে না।

1. https://supabase.com → **Login** করুন (account না থাকলে GitHub দিয়ে sign up করুন — free)।
2. **New project** ক্লিক করুন → নাম দিন `harano-shobdo` → Region: **Singapore (ap-southeast-1)** → database password শক্ত দিন ও লিখে রাখুন → **Create new project** → প্রায় ২ মিনিট অপেক্ষা করুন।
3. বাম পাশের মেনুতে **SQL Editor** ক্লিক করুন।
4. উপরে **+ New query** ক্লিক করুন।
5. `supabase/sql/FULL_SETUP_ONE_FILE.sql` ফাইলটা খুলে **পুরোটা কপি** করে সেখানে paste করুন।
6. নিচে ডানদিকে সবুজ **Run** বাটনে ক্লিক করুন (অথবা `Ctrl + Enter`)।
7. Result-এ **`FULL SETUP DONE`** আর `divisions = 8`, `districts = 64` দেখলে সেটআপ শেষ ✅
8. লাল error দেখলে error-এর লেখাটা হুবহু কপি করে Muse-কে পাঠান — নিজে ঠিক করতে যাবেন না।
9. ফাইলটা আবার Run করলেও আগের data মুছবে না (idempotent)।

তারপর key গুলো নিন: **Project Settings → API** থেকে Project URL, anon key, service_role key কপি করে `.env.local`-এ (আর পরে Vercel-এ) বসান।

### Admin বানানো / Creating the admin

1. Supabase বাম মেনু → **Authentication** → **Users** → **Add user** → **Create new user**।
2. আপনার admin email + শক্ত password দিন → **Auto Confirm User** ON করুন → **Create user**।
3. **SQL Editor** → **New query** → নিচের লাইনটা চালান (email নিজেরটা বসান):

```sql
update public.profiles set role = 'admin'
where email = 'admin@example.com';   -- ← নিজের admin email বসান
```

4. যাচাই করতে চাইলে চালান:

```sql
select case when exists (
  select 1 from public.profiles
  where email = 'admin@example.com' and role = 'admin')
then 'ADMIN DONE' else 'ADMIN NOT FOUND — email ঠিক আছে কিনা দেখুন'
end as result;
```

`ADMIN DONE` দেখলে ঠিক আছে ✅ তারপর website-এর **`/foisal`** পেজে গিয়ে ওই email/password দিয়ে login করুন।

> 🔒 **মনে রাখবেন:** Admin শুধু `/foisal`-এ। `/admin` খুললে 404 আসবে — এটা ভুল না, ইচ্ছা করেই এমন। Public পেজে admin panel-এর কোনো link নেই।

---

## Google login চালু করা / Enable Google sign-in (leaderboard-এর জন্য)

Google login **শুধু** leaderboard-এ নাম/ছবি/পয়েন্ট save করার জন্য। Login ছাড়াও সবাই সব দেখতে, শুনতে, রেকর্ড করতে, ভোট দিতে, খেলতে পারবে — শুধু সেগুলো কারো নামে save হয়ে থাকবে না। খরচ: **সম্পূর্ণ free** (Supabase free plan + Google Cloud free)।

আগে উপরের Supabase সেটআপ (এক ফাইল SQL) শেষ করুন, তারপর:

### ধাপ ১ — Google Cloud-এ OAuth client বানানো
1. https://console.cloud.google.com → উপরে project বেছে নিন, না থাকলে **New Project** → নাম `harano-shobdo` → **Create**।
2. বাম মেনু → **APIs & Services** → **OAuth consent screen** → **External** → **Create**।
3. App name: `হারানো শব্দ`, User support email: নিজের email, Developer contact: নিজের email → **Save and Continue** করে বাকি ধাপগুলো শেষ করুন।
4. বাম মেনু → **APIs & Services** → **Credentials** → **+ Create Credentials** → **OAuth client ID**।
5. Application type: **Web application**, Name: `Harano Shobdo Web`।
6. **Authorized redirect URIs**-তে **+ Add URI** করে এই ঠিকানাটা বসান (নিজের Supabase project ref বসাবেন — Supabase Dashboard → Project Settings → API → Project URL-এ পাবেন):
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
7. **Create** → **Client ID** আর **Client Secret** কপি করে রাখুন।

### ধাপ ২ — Supabase-এ Google provider চালু করা
1. Supabase Dashboard → বাম মেনু **Authentication** → **Providers** (বা **Sign In / Providers**)।
2. তালিকায় **Google** খুলুন → **Enable** ON করুন।
3. ধাপ ১-এর **Client ID** আর **Client Secret** বসান → **Save**।

### ধাপ ৩ — Redirect URL বসানো
1. Supabase → **Authentication** → **URL Configuration**।
2. **Site URL**: live site-এর ঠিকানা, যেমন `https://harano-shobdo.vercel.app` (local test-এ `http://localhost:3000`)।
3. **Redirect URLs**-তে একে একে যোগ করুন:
   ```
   http://localhost:3000/auth/callback
   https://harano-shobdo.vercel.app/auth/callback
   ```
   (নিজের আসল Vercel domain বসাবেন।)
4. **Save**।

### ধাপ ৪ — Env বসিয়ে redeploy
`.env.local` আর Vercel-এ এই তিনটা থাকলেই হবে (নতুন কোনো key লাগে না — Google-এর Client ID/Secret Supabase-এর ভেতরেই থাকে, website-এ বসাতে হয় না):

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
NEXT_PUBLIC_SITE_URL=https://harano-shobdo.vercel.app
```

তারপর Vercel-এ **Redeploy** করুন। Site খুলে উপরে **G লগইন** বাটনে ক্লিক করলে Google-এর পেজ আসবে, login শেষে **আমার প্রোফাইল** (`/profile`) খুলবে — নাম/জেলা/ছবি edit করে save করলেই **leaderboard**-এ নাম উঠবে।

### Google login কাজ না করলে
- **"redirect_uri_mismatch"** → ধাপ ১-এর ৬ নম্বরে Supabase callback URL হুবহু মেলেনি। Project ref ঠিক আছে কিনা দেখুন।
- **Login শেষে profile-এ ফিরে আসে না / login=failed** → ধাপ ৩-এর Redirect URLs-তে নিজের domain-এর `/auth/callback` নেই।
- **বাটনে ক্লিক করলে "Google login এখনো চালু হয়নি"** → `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` বসানো হয়নি, বা বসিয়ে redeploy করা হয়নি।
- **নাম leaderboard-এ উঠছে না** → এক ফাইল SQL-টা সর্বশেষ version দিয়ে আবার Run করুন (আবার চালানো নিরাপদ), তারপর logout করে আবার Google login করুন।

### ডেমো কণ্ঠ ও মোছা
সেট করা ডেমো শব্দ/কণ্ঠ Supabase connect করার পরেও শোনা যাবে (সব `is_demo` চিহ্নিত, SQL-এর ১৫ নম্বর অংশে seed হয়)। মুছতে চাইলে admin panel **`/foisal`** → **🧹 ডেমো তথ্য** → **সব ডেমো মুছে ফেলুন**, অথবা তালিকা থেকে একটা একটা করে **মুছুন**। আসল user-এর কণ্ঠে হাত পড়বে না।

---

## Cloudflare R2 (audio storage) সেটআপ

1. https://dash.cloudflare.com → login (free account)।
2. বাম মেনু → **R2 Object Storage** → **Create bucket** → নাম দিন `harano-shobdo-audio` → **Create bucket**।
   (প্রথমবার R2 চালু করতে card চাইতে পারে, কিন্তু free tier-এর মধ্যে থাকলে টাকা কাটবে না — নিচে costs দেখুন।)
3. Bucket খুলে **Settings** → **Public access** চালু করুন (R2.dev subdomain) → ওই URL-টাই `R2_PUBLIC_URL`।
4. R2 পেজে **Manage R2 API Tokens** → **Create API token** → permission **Object Read & Write**, bucket শুধু `harano-shobdo-audio` → **Create**।
5. দেখানো **Access Key ID** ও **Secret Access Key** কপি করে `.env.local`-এ বসান (secret পরে আর দেখা যাবে না — এখনই লিখে রাখুন)। Account ID R2 পেজেই পাবেন।

## Cloudflare Turnstile (spam protection) সেটআপ

1. Cloudflare Dashboard → **Turnstile** → **Add widget**।
2. নাম দিন `harano-shobdo`, hostname-এ যোগ করুন: `localhost` এবং আপনার live domain (যেমন `harano-shobdo.vercel.app`)।
3. **Create** → **Site Key** ও **Secret Key** কপি করে `.env.local`-এ বসান।

---

## Vercel-এ deploy (live করা) / Deploy to Vercel

1. Code GitHub-এ push করুন (repo private রাখলেও চলবে)।
2. https://vercel.com → **Login with GitHub** (free Hobby plan)।
3. **Add New…** → **Project** → তালিকা থেকে `harano-shobdo` repo-র পাশে **Import** ক্লিক করুন।
4. Framework নিজে থেকেই **Next.js** ধরা পড়বে — Build Command / Output বদলাবেন না।
5. **Environment Variables** অংশ খুলুন → `.env.local`-এর প্রতিটা variable একে একে যোগ করুন:
   Name-এ variable-এর নাম, Value-তে আসল মান → **Add**। (১৩টা variable-ই দিতে হবে।)
   `NEXT_PUBLIC_SITE_URL`-এ পরে পাওয়া Vercel URL-টা বসাবেন — প্রথমে আন্দাজে `https://harano-shobdo.vercel.app` দিয়ে রাখুন, deploy-এর পর ঠিক করে আবার deploy করুন।
6. **Deploy** ক্লিক করুন → ১–৩ মিনিট অপেক্ষা → **Congratulations** পেজে live URL পাবেন।
7. Live URL খুলে যাচাই করুন: homepage আসছে কিনা, জেলা বাছা যাচ্ছে কিনা, `/foisal`-এ admin login হচ্ছে কিনা, `/admin`-এ 404 আসছে কিনা।
8. পরে code বদলে GitHub-এ push করলেই Vercel নিজে থেকে আবার deploy করবে। Env variable বদলালে Vercel → Project → **Deployments** → শেষ deployment-এর `…` মেনু → **Redeploy** করতে হবে।

---

## কোন কোন account লাগবে, খরচ কত / Accounts & costs

সবগুলোই free tier-এ শুরু করা যায়। সত্যি কথা: free tier-এর সীমা পার হলে তখনই শুধু খরচ আসবে।

| Service | কেন লাগবে | Free tier (মোটামুটি) |
|---|---|---|
| **GitHub** | Code রাখা | Free — private repo-ও free |
| **Supabase** | Database + admin login | Free: ৫০০ MB database, ৫০,০০০ monthly active user। ⚠️ Free project ১ সপ্তাহ ব্যবহার না হলে pause হয়ে যায় — dashboard থেকে এক ক্লিকে আবার চালু করা যায় |
| **Cloudflare R2** | Audio file রাখা | Free: ১০ GB storage/মাস, egress (download) সম্পূর্ণ free। চালু করতে card লাগতে পারে |
| **Cloudflare Turnstile** | Spam/bot আটকানো | সম্পূর্ণ free |
| **Vercel** | Website hosting | Free Hobby: ব্যক্তিগত project-এর জন্য যথেষ্ট |
| **Open-Meteo** | জেলার আবহাওয়া | Free, key লাগে না (non-commercial ব্যবহারে) |

নিজের domain (যেমন `haranoshobdo.com`) চাইলে সেটা আলাদা কিনতে হবে (বছরে মোটামুটি ৳১,২০০–১,৮০০) — বাধ্যতামূলক না, Vercel-এর free URL দিয়েই চলবে।

---

## ফোনে test করা / Phone testing

- **একই Wi-Fi-তে:** কম্পিউটারে `npm run dev` চালিয়ে কম্পিউটারের local IP দেখুন (`ipconfig` / `ifconfig`), তারপর ফোনের browser-এ খুলুন `http://<কম্পিউটারের-IP>:3000`।
  ⚠️ সতর্কতা: microphone শুধু **HTTPS** বা `localhost`-এ কাজ করে — local IP (http) দিয়ে ফোনে mic চলবে না। এটা browser-এর নিয়ম, app-এর ভুল না।
- **আসল mic test:** Vercel-এ deploy করে live HTTPS URL ফোনে খুলুন — সেখানেই রেকর্ডিং ঠিকমতো test হবে।
- ফোনে Chrome/Safari-র আসল browser ব্যবহার করুন, Facebook/Messenger-এর ভেতরের browser না (নিচে troubleshooting দেখুন)।

---

## সমস্যা হলে / Troubleshooting

### 🎤 Microphone কাজ করছে না / Mic blocked
1. Browser-এর address bar-এ তালা (🔒) icon → **Site settings / Permissions** → **Microphone → Allow** করুন, তারপর page reload করুন।
2. Site-টা HTTPS-এ আছে কিনা দেখুন (`https://` দিয়ে শুরু)। `http://` (localhost ছাড়া) হলে browser mic দেবেই না।
3. ফোনের Settings → Apps → Browser → Permissions → Microphone ON আছে কিনা দেখুন।
4. অন্য app (call/recorder) mic ধরে রাখলে বন্ধ করে আবার চেষ্টা করুন।

### 📱 Facebook/Messenger-এর ভেতরের browser-এ খুলছে না
Facebook app-এর ভেতরের browser (in-app browser) প্রায়ই microphone দেয় না। Link-টা কপি করে ফোনের **Chrome বা Safari**-তে paste করে খুলুন। Page-এ share করার সময় এই কথাটা লিখে দিলে visitor-দের সুবিধা হবে।

### ⚙️ Env variable কাজ করছে না / Env not loading
1. ফাইলের নাম ঠিক `.env.local` কিনা দেখুন (`.env.example` না, `.env.local.txt` না)।
2. `.env.local` project-এর মূল folder-এ (`package.json`-এর পাশে) আছে কিনা দেখুন।
3. মান বদলানোর পর `npm run dev` বন্ধ (`Ctrl + C`) করে আবার চালান।
4. Variable-এর নাম হুবহু মিলিয়ে দেখুন — একটা অক্ষর ভুল হলেই কাজ করবে না। `NEXT_PUBLIC_` দিয়ে শুরুগুলোই শুধু browser-এ যায়।
5. Vercel-এ হলে: Project → **Settings → Environment Variables**-এ সব আছে কিনা দেখে **Redeploy** করুন।

### 🔐 /foisal-এ login হচ্ছে না
1. Supabase Authentication-এ ওই email-এর user আছে কিনা, **Auto Confirm** হয়েছিল কিনা দেখুন।
2. SQL Editor-এ উপরের যাচাই query চালিয়ে `ADMIN DONE` আসে কিনা দেখুন — না এলে UPDATE query-তে email ঠিক করে আবার চালান।
3. `.env.local` / Vercel-এ `NEXT_PUBLIC_SUPABASE_URL` ও anon key ঠিক project-এর কিনা মিলিয়ে দেখুন।

### 🗄️ SQL Run-এ লাল error
Error-এর লেখাটা হুবহু কপি করে Muse-কে পাঠান। কোন লাইনে error সেটাও লিখুন। নিজে table মুছতে যাবেন না।

---

## Demo বনাম Live — সৎ কথা / Demo vs live honesty

- **Demo mode** (Supabase/R2 key ছাড়া): site পুরোপুরি দেখা ও ঘাঁটা যাবে, কিন্তু data browser-এর ভেতরেই থাকবে — অন্য কেউ দেখতে পাবে না, browser data মুছলে হারিয়ে যাবে। Demo শব্দ/কণ্ঠ সবসময় "demo/উদাহরণ" চিহ্নিত — ওগুলো আসল মানুষের রেকর্ডিং না।
- **Live mode** (Supabase SQL + R2 + Vercel env ঠিকঠাক বসানো): visitor-দের রেকর্ডিং সত্যিকারের database-এ জমা হবে, admin approve করলে সবার জন্য প্রকাশ পাবে, audio R2 থেকে বাজবে।
- ডেমো কণ্ঠ Supabase connect করার পরেও শোনা যাবে; মুছতে চাইলে admin panel (`/foisal` → 🧹 ডেমো তথ্য) থেকে সব একসাথে বা একটা একটা করে মুছুন।
- কোনো feature "আছে" বললেও সেটা live account ছাড়া যাচাই করা যায়নি — এমন জিনিস `PROGRESS.md`-তে আলাদা করে লেখা আছে।

## Folder structure

```
harano-shobdo/
├── app/                  # Next.js pages (App Router)
├── components/           # UI components (উঠোন, map, recorder…)
├── lib/                  # Supabase/R2 client, helper
├── public/               # ছবি, icon, static file
├── supabase/
│   └── sql/
│       └── FULL_SETUP_ONE_FILE.sql   # ← একবার Run করার পুরো database সেটআপ
├── .env.example          # env variable-এর নমুনা (placeholder শুধু)
├── .env.local            # আপনার আসল key (নিজে বানাবেন, GitHub-এ যাবে না)
├── README.md             # এই ফাইল
├── PROGRESS.md           # কোন phase কতদূর, এরপর কী
└── CREDITS.md            # data/font/license-এর কৃতজ্ঞতা
```

## License ও কৃতজ্ঞতা

বাইরের data, map boundary আর font-এর license-এর বিবরণ [CREDITS.md](./CREDITS.md)-তে আছে। কোডের অগ্রগতি ও বাকি কাজ [PROGRESS.md](./PROGRESS.md)-তে।

**FS Foisal Studios**-এর একটি উদ্যোগ 🇧🇩

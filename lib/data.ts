import type { Division, District, Upazila, Thana, Concept, Variant, Recording, SiteSettings } from "./types";

export const divisions: Division[] = [
 {
  "id": "dhaka",
  "nameBn": "ঢাকা",
  "nameEn": "Dhaka",
  "color": "#e8a33d"
 },
 {
  "id": "chattogram",
  "nameBn": "চট্টগ্রাম",
  "nameEn": "Chattogram",
  "color": "#3f9d63"
 },
 {
  "id": "khulna",
  "nameBn": "খুলনা",
  "nameEn": "Khulna",
  "color": "#2e7d6b"
 },
 {
  "id": "rajshahi",
  "nameBn": "রাজশাহী",
  "nameEn": "Rajshahi",
  "color": "#c4633f"
 },
 {
  "id": "barishal",
  "nameBn": "বরিশাল",
  "nameEn": "Barishal",
  "color": "#4a7fb5"
 },
 {
  "id": "sylhet",
  "nameBn": "সিলেট",
  "nameEn": "Sylhet",
  "color": "#7a9e43"
 },
 {
  "id": "rangpur",
  "nameBn": "রংপুর",
  "nameEn": "Rangpur",
  "color": "#b5547d"
 },
 {
  "id": "mymensingh",
  "nameBn": "ময়মনসিংহ",
  "nameEn": "Mymensingh",
  "color": "#8a6fc9"
 }
];
export const districts: District[] = [
 {
  "id": "dhaka",
  "slug": "dhaka",
  "nameBn": "ঢাকা",
  "nameEn": "Dhaka",
  "divisionId": "dhaka",
  "lat": 23.81,
  "lng": 90.41,
  "terrain": "city"
 },
 {
  "id": "faridpur",
  "slug": "faridpur",
  "nameBn": "ফরিদপুর",
  "nameEn": "Faridpur",
  "divisionId": "dhaka",
  "lat": 23.61,
  "lng": 89.84,
  "terrain": "river"
 },
 {
  "id": "gazipur",
  "slug": "gazipur",
  "nameBn": "গাজীপুর",
  "nameEn": "Gazipur",
  "divisionId": "dhaka",
  "lat": 24.0,
  "lng": 90.43,
  "terrain": "village"
 },
 {
  "id": "gopalganj",
  "slug": "gopalganj",
  "nameBn": "গোপালগঞ্জ",
  "nameEn": "Gopalganj",
  "divisionId": "dhaka",
  "lat": 23.01,
  "lng": 89.83,
  "terrain": "haor"
 },
 {
  "id": "kishoreganj",
  "slug": "kishoreganj",
  "nameBn": "কিশোরগঞ্জ",
  "nameEn": "Kishoreganj",
  "divisionId": "dhaka",
  "lat": 24.43,
  "lng": 90.78,
  "terrain": "haor"
 },
 {
  "id": "madaripur",
  "slug": "madaripur",
  "nameBn": "মাদারীপুর",
  "nameEn": "Madaripur",
  "divisionId": "dhaka",
  "lat": 23.16,
  "lng": 90.19,
  "terrain": "river"
 },
 {
  "id": "manikganj",
  "slug": "manikganj",
  "nameBn": "মানিকগঞ্জ",
  "nameEn": "Manikganj",
  "divisionId": "dhaka",
  "lat": 23.86,
  "lng": 90.0,
  "terrain": "paddy"
 },
 {
  "id": "munshiganj",
  "slug": "munshiganj",
  "nameBn": "মুন্সীগঞ্জ",
  "nameEn": "Munshiganj",
  "divisionId": "dhaka",
  "lat": 23.54,
  "lng": 90.53,
  "terrain": "river"
 },
 {
  "id": "narayanganj",
  "slug": "narayanganj",
  "nameBn": "নারায়ণগঞ্জ",
  "nameEn": "Narayanganj",
  "divisionId": "dhaka",
  "lat": 23.62,
  "lng": 90.5,
  "terrain": "old-town"
 },
 {
  "id": "narsingdi",
  "slug": "narsingdi",
  "nameBn": "নরসিংদী",
  "nameEn": "Narsingdi",
  "divisionId": "dhaka",
  "lat": 23.92,
  "lng": 90.72,
  "terrain": "paddy"
 },
 {
  "id": "rajbari",
  "slug": "rajbari",
  "nameBn": "রাজবাড়ী",
  "nameEn": "Rajbari",
  "divisionId": "dhaka",
  "lat": 23.76,
  "lng": 89.64,
  "terrain": "paddy"
 },
 {
  "id": "shariatpur",
  "slug": "shariatpur",
  "nameBn": "শরীয়তপুর",
  "nameEn": "Shariatpur",
  "divisionId": "dhaka",
  "lat": 23.24,
  "lng": 90.43,
  "terrain": "char"
 },
 {
  "id": "tangail",
  "slug": "tangail",
  "nameBn": "টাঙ্গাইল",
  "nameEn": "Tangail",
  "divisionId": "dhaka",
  "lat": 24.25,
  "lng": 89.92,
  "terrain": "village"
 },
 {
  "id": "bandarban",
  "slug": "bandarban",
  "nameBn": "বান্দরবান",
  "nameEn": "Bandarban",
  "divisionId": "chattogram",
  "lat": 22.2,
  "lng": 92.22,
  "terrain": "hills"
 },
 {
  "id": "brahmanbaria",
  "slug": "brahmanbaria",
  "nameBn": "ব্রাহ্মণবাড়িয়া",
  "nameEn": "Brahmanbaria",
  "divisionId": "chattogram",
  "lat": 23.96,
  "lng": 91.11,
  "terrain": "haor"
 },
 {
  "id": "chandpur",
  "slug": "chandpur",
  "nameBn": "চাঁদপুর",
  "nameEn": "Chandpur",
  "divisionId": "chattogram",
  "lat": 23.23,
  "lng": 90.63,
  "terrain": "river"
 },
 {
  "id": "chattogram",
  "slug": "chattogram",
  "nameBn": "চট্টগ্রাম",
  "nameEn": "Chattogram",
  "divisionId": "chattogram",
  "lat": 22.36,
  "lng": 91.78,
  "terrain": "coast"
 },
 {
  "id": "cumilla",
  "slug": "cumilla",
  "nameBn": "কুমিল্লা",
  "nameEn": "Cumilla",
  "divisionId": "chattogram",
  "lat": 23.46,
  "lng": 91.18,
  "terrain": "paddy"
 },
 {
  "id": "coxs-bazar",
  "slug": "coxs-bazar",
  "nameBn": "কক্সবাজার",
  "nameEn": "Cox's Bazar",
  "divisionId": "chattogram",
  "lat": 21.45,
  "lng": 92.01,
  "terrain": "coast"
 },
 {
  "id": "feni",
  "slug": "feni",
  "nameBn": "ফেনী",
  "nameEn": "Feni",
  "divisionId": "chattogram",
  "lat": 23.02,
  "lng": 91.4,
  "terrain": "paddy"
 },
 {
  "id": "khagrachhari",
  "slug": "khagrachhari",
  "nameBn": "খাগড়াছড়ি",
  "nameEn": "Khagrachhari",
  "divisionId": "chattogram",
  "lat": 23.12,
  "lng": 91.98,
  "terrain": "hills"
 },
 {
  "id": "lakshmipur",
  "slug": "lakshmipur",
  "nameBn": "লক্ষ্মীপুর",
  "nameEn": "Lakshmipur",
  "divisionId": "chattogram",
  "lat": 22.94,
  "lng": 90.83,
  "terrain": "coast"
 },
 {
  "id": "noakhali",
  "slug": "noakhali",
  "nameBn": "নোয়াখালী",
  "nameEn": "Noakhali",
  "divisionId": "chattogram",
  "lat": 22.87,
  "lng": 91.1,
  "terrain": "char"
 },
 {
  "id": "rangamati",
  "slug": "rangamati",
  "nameBn": "রাঙ্গামাটি",
  "nameEn": "Rangamati",
  "divisionId": "chattogram",
  "lat": 22.65,
  "lng": 92.17,
  "terrain": "hills"
 },
 {
  "id": "bagerhat",
  "slug": "bagerhat",
  "nameBn": "বাগেরহাট",
  "nameEn": "Bagerhat",
  "divisionId": "khulna",
  "lat": 22.65,
  "lng": 89.79,
  "terrain": "sundarbans"
 },
 {
  "id": "chuadanga",
  "slug": "chuadanga",
  "nameBn": "চুয়াডাঙ্গা",
  "nameEn": "Chuadanga",
  "divisionId": "khulna",
  "lat": 23.64,
  "lng": 88.84,
  "terrain": "paddy"
 },
 {
  "id": "jashore",
  "slug": "jashore",
  "nameBn": "যশোর",
  "nameEn": "Jashore",
  "divisionId": "khulna",
  "lat": 23.17,
  "lng": 89.21,
  "terrain": "paddy"
 },
 {
  "id": "jhenaidah",
  "slug": "jhenaidah",
  "nameBn": "ঝিনাইদহ",
  "nameEn": "Jhenaidah",
  "divisionId": "khulna",
  "lat": 23.54,
  "lng": 89.17,
  "terrain": "paddy"
 },
 {
  "id": "khulna",
  "slug": "khulna",
  "nameBn": "খুলনা",
  "nameEn": "Khulna",
  "divisionId": "khulna",
  "lat": 22.85,
  "lng": 89.54,
  "terrain": "sundarbans"
 },
 {
  "id": "kushtia",
  "slug": "kushtia",
  "nameBn": "কুষ্টিয়া",
  "nameEn": "Kushtia",
  "divisionId": "khulna",
  "lat": 23.9,
  "lng": 89.12,
  "terrain": "river"
 },
 {
  "id": "magura",
  "slug": "magura",
  "nameBn": "মাগুরা",
  "nameEn": "Magura",
  "divisionId": "khulna",
  "lat": 23.49,
  "lng": 89.42,
  "terrain": "village"
 },
 {
  "id": "meherpur",
  "slug": "meherpur",
  "nameBn": "মেহেরপুর",
  "nameEn": "Meherpur",
  "divisionId": "khulna",
  "lat": 23.76,
  "lng": 88.63,
  "terrain": "village"
 },
 {
  "id": "narail",
  "slug": "narail",
  "nameBn": "নড়াইল",
  "nameEn": "Narail",
  "divisionId": "khulna",
  "lat": 23.17,
  "lng": 89.51,
  "terrain": "river"
 },
 {
  "id": "satkhira",
  "slug": "satkhira",
  "nameBn": "সাতক্ষীরা",
  "nameEn": "Satkhira",
  "divisionId": "khulna",
  "lat": 22.72,
  "lng": 89.07,
  "terrain": "sundarbans"
 },
 {
  "id": "bogura",
  "slug": "bogura",
  "nameBn": "বগুড়া",
  "nameEn": "Bogura",
  "divisionId": "rajshahi",
  "lat": 24.85,
  "lng": 89.37,
  "terrain": "barind"
 },
 {
  "id": "joypurhat",
  "slug": "joypurhat",
  "nameBn": "জয়পুরহাট",
  "nameEn": "Joypurhat",
  "divisionId": "rajshahi",
  "lat": 25.1,
  "lng": 89.03,
  "terrain": "barind"
 },
 {
  "id": "naogaon",
  "slug": "naogaon",
  "nameBn": "নওগাঁ",
  "nameEn": "Naogaon",
  "divisionId": "rajshahi",
  "lat": 24.79,
  "lng": 88.94,
  "terrain": "barind"
 },
 {
  "id": "natore",
  "slug": "natore",
  "nameBn": "নাটোর",
  "nameEn": "Natore",
  "divisionId": "rajshahi",
  "lat": 24.42,
  "lng": 89.0,
  "terrain": "paddy"
 },
 {
  "id": "chapai-nawabganj",
  "slug": "chapai-nawabganj",
  "nameBn": "চাঁপাইনবাবগঞ্জ",
  "nameEn": "Chapai Nawabganj",
  "divisionId": "rajshahi",
  "lat": 24.6,
  "lng": 88.28,
  "terrain": "barind"
 },
 {
  "id": "pabna",
  "slug": "pabna",
  "nameBn": "পাবনা",
  "nameEn": "Pabna",
  "divisionId": "rajshahi",
  "lat": 24.01,
  "lng": 89.24,
  "terrain": "char"
 },
 {
  "id": "rajshahi",
  "slug": "rajshahi",
  "nameBn": "রাজশাহী",
  "nameEn": "Rajshahi",
  "divisionId": "rajshahi",
  "lat": 24.37,
  "lng": 88.6,
  "terrain": "old-town"
 },
 {
  "id": "sirajganj",
  "slug": "sirajganj",
  "nameBn": "সিরাজগঞ্জ",
  "nameEn": "Sirajganj",
  "divisionId": "rajshahi",
  "lat": 24.45,
  "lng": 89.71,
  "terrain": "char"
 },
 {
  "id": "barguna",
  "slug": "barguna",
  "nameBn": "বরগুনা",
  "nameEn": "Barguna",
  "divisionId": "barishal",
  "lat": 22.15,
  "lng": 90.13,
  "terrain": "coast"
 },
 {
  "id": "barishal",
  "slug": "barishal",
  "nameBn": "বরিশাল",
  "nameEn": "Barishal",
  "divisionId": "barishal",
  "lat": 22.7,
  "lng": 90.37,
  "terrain": "river"
 },
 {
  "id": "bhola",
  "slug": "bhola",
  "nameBn": "ভোলা",
  "nameEn": "Bhola",
  "divisionId": "barishal",
  "lat": 22.69,
  "lng": 90.65,
  "terrain": "char"
 },
 {
  "id": "jhalokati",
  "slug": "jhalokati",
  "nameBn": "ঝালকাঠি",
  "nameEn": "Jhalokati",
  "divisionId": "barishal",
  "lat": 22.64,
  "lng": 90.2,
  "terrain": "river"
 },
 {
  "id": "patuakhali",
  "slug": "patuakhali",
  "nameBn": "পটুয়াখালী",
  "nameEn": "Patuakhali",
  "divisionId": "barishal",
  "lat": 22.36,
  "lng": 90.33,
  "terrain": "coast"
 },
 {
  "id": "pirojpur",
  "slug": "pirojpur",
  "nameBn": "পিরোজপুর",
  "nameEn": "Pirojpur",
  "divisionId": "barishal",
  "lat": 22.58,
  "lng": 89.98,
  "terrain": "river"
 },
 {
  "id": "habiganj",
  "slug": "habiganj",
  "nameBn": "হবিগঞ্জ",
  "nameEn": "Habiganj",
  "divisionId": "sylhet",
  "lat": 24.37,
  "lng": 91.42,
  "terrain": "tea-garden"
 },
 {
  "id": "moulvibazar",
  "slug": "moulvibazar",
  "nameBn": "মৌলভীবাজার",
  "nameEn": "Moulvibazar",
  "divisionId": "sylhet",
  "lat": 24.48,
  "lng": 91.78,
  "terrain": "tea-garden"
 },
 {
  "id": "sunamganj",
  "slug": "sunamganj",
  "nameBn": "সুনামগঞ্জ",
  "nameEn": "Sunamganj",
  "divisionId": "sylhet",
  "lat": 25.07,
  "lng": 91.4,
  "terrain": "haor"
 },
 {
  "id": "sylhet",
  "slug": "sylhet",
  "nameBn": "সিলেট",
  "nameEn": "Sylhet",
  "divisionId": "sylhet",
  "lat": 24.9,
  "lng": 91.87,
  "terrain": "tea-garden"
 },
 {
  "id": "dinajpur",
  "slug": "dinajpur",
  "nameBn": "দিনাজপুর",
  "nameEn": "Dinajpur",
  "divisionId": "rangpur",
  "lat": 25.63,
  "lng": 88.63,
  "terrain": "paddy"
 },
 {
  "id": "gaibandha",
  "slug": "gaibandha",
  "nameBn": "গাইবান্ধা",
  "nameEn": "Gaibandha",
  "divisionId": "rangpur",
  "lat": 25.33,
  "lng": 89.53,
  "terrain": "char"
 },
 {
  "id": "kurigram",
  "slug": "kurigram",
  "nameBn": "কুড়িগ্রাম",
  "nameEn": "Kurigram",
  "divisionId": "rangpur",
  "lat": 25.81,
  "lng": 89.64,
  "terrain": "char"
 },
 {
  "id": "lalmonirhat",
  "slug": "lalmonirhat",
  "nameBn": "লালমনিরহাট",
  "nameEn": "Lalmonirhat",
  "divisionId": "rangpur",
  "lat": 25.92,
  "lng": 89.45,
  "terrain": "paddy"
 },
 {
  "id": "nilphamari",
  "slug": "nilphamari",
  "nameBn": "নীলফামারী",
  "nameEn": "Nilphamari",
  "divisionId": "rangpur",
  "lat": 25.93,
  "lng": 88.86,
  "terrain": "paddy"
 },
 {
  "id": "panchagarh",
  "slug": "panchagarh",
  "nameBn": "পঞ্চগড়",
  "nameEn": "Panchagarh",
  "divisionId": "rangpur",
  "lat": 26.34,
  "lng": 88.55,
  "terrain": "tea-garden"
 },
 {
  "id": "rangpur",
  "slug": "rangpur",
  "nameBn": "রংপুর",
  "nameEn": "Rangpur",
  "divisionId": "rangpur",
  "lat": 25.74,
  "lng": 89.24,
  "terrain": "paddy"
 },
 {
  "id": "thakurgaon",
  "slug": "thakurgaon",
  "nameBn": "ঠাকুরগাঁও",
  "nameEn": "Thakurgaon",
  "divisionId": "rangpur",
  "lat": 26.03,
  "lng": 88.47,
  "terrain": "paddy"
 },
 {
  "id": "jamalpur",
  "slug": "jamalpur",
  "nameBn": "জামালপুর",
  "nameEn": "Jamalpur",
  "divisionId": "mymensingh",
  "lat": 24.94,
  "lng": 89.94,
  "terrain": "char"
 },
 {
  "id": "mymensingh",
  "slug": "mymensingh",
  "nameBn": "ময়মনসিংহ",
  "nameEn": "Mymensingh",
  "divisionId": "mymensingh",
  "lat": 24.75,
  "lng": 90.41,
  "terrain": "river"
 },
 {
  "id": "netrokona",
  "slug": "netrokona",
  "nameBn": "নেত্রকোণা",
  "nameEn": "Netrokona",
  "divisionId": "mymensingh",
  "lat": 24.88,
  "lng": 90.73,
  "terrain": "haor"
 },
 {
  "id": "sherpur",
  "slug": "sherpur",
  "nameBn": "শেরপুর",
  "nameEn": "Sherpur",
  "divisionId": "mymensingh",
  "lat": 25.02,
  "lng": 90.02,
  "terrain": "village"
 }
];
// Representative real upazilas (full list seeded via SQL/admin; unions & villages addable in admin)
export const upazilas: Upazila[] = [
  {id:"savar",nameBn:"সাভার",nameEn:"Savar",districtId:"dhaka"},
  {id:"keraniganj",nameBn:"কেরানীগঞ্জ",nameEn:"Keraniganj",districtId:"dhaka"},
  {id:"sreemangal",nameBn:"শ্রীমঙ্গল",nameEn:"Sreemangal",districtId:"moulvibazar"},
  {id:"beanibazar",nameBn:"বিয়ানীবাজার",nameEn:"Beanibazar",districtId:"sylhet"},
  {id:"teknaf",nameBn:"টেকনাফ",nameEn:"Teknaf",districtId:"coxs-bazar"},
  {id:"mongla",nameBn:"মোংলা",nameEn:"Mongla",districtId:"bagerhat"},
  {id:"tahirpur",nameBn:"তাহিরপুর",nameEn:"Tahirpur",districtId:"sunamganj"},
  {id:"charfesson",nameBn:"চরফ্যাশন",nameEn:"Char Fasson",districtId:"bhola"},
];
// Metropolitan / police thanas are modelled separately from upazilas
export const thanas: Thana[] = [
  {id:"mirpur",nameBn:"মিরপুর",nameEn:"Mirpur",districtId:"dhaka",kind:"metropolitan"},
  {id:"uttara",nameBn:"উত্তরা",nameEn:"Uttara",districtId:"dhaka",kind:"metropolitan"},
  {id:"kotwali-ctg",nameBn:"কোতোয়ালী",nameEn:"Kotwali",districtId:"chattogram",kind:"metropolitan"},
  {id:"kotwali-syl",nameBn:"কোতোয়ালী",nameEn:"Kotwali",districtId:"sylhet",kind:"metropolitan"},
  {id:"sonadanga",nameBn:"সোনাডাঙ্গা",nameEn:"Sonadanga",districtId:"khulna",kind:"metropolitan"},
  {id:"boalia",nameBn:"বোয়ালিয়া",nameEn:"Boalia",districtId:"rajshahi",kind:"metropolitan"},
  {id:"kotwali-bar",nameBn:"কোতোয়ালী",nameEn:"Kotwali",districtId:"barishal",kind:"metropolitan"},
  {id:"kotwali-rng",nameBn:"কোতোয়ালী",nameEn:"Kotwali",districtId:"rangpur",kind:"metropolitan"},
];

// Demo concepts/variants: widely-known regional examples, clearly flagged demo and removable in admin.
// Never present these as verified field recordings.
export const concepts: Concept[] = [
  {id:"ami-jabo",textBn:"আমি যাবো",textEn:"I will go",banglish:"ami jabo",category:"দৈনন্দিন",isDemo:true},
  {id:"pani",textBn:"পানি",textEn:"Water",banglish:"pani",category:"দৈনন্দিন",isDemo:true},
  {id:"chele",textBn:"ছেলে",textEn:"Boy / son",banglish:"chele",category:"পরিবার",isDemo:true},
  {id:"meye",textBn:"মেয়ে",textEn:"Girl / daughter",banglish:"meye",category:"পরিবার",isDemo:true},
  {id:"taka",textBn:"টাকা",textEn:"Money / taka",banglish:"taka",category:"দৈনন্দিন",isDemo:true},
  {id:"ekhon",textBn:"এখন",textEn:"Now",banglish:"ekhon",category:"সময়",isDemo:true},
];
export const variants: Variant[] = [
  {id:"v-jamu",conceptId:"ami-jabo",wordBn:"আমি যামু",roman:"ami jamu",districtId:"dhaka",note:"ঢাকার কথ্য রূপ (ডেমো)",isDemo:true},
  {id:"v-jaimu",conceptId:"ami-jabo",wordBn:"আমি যাইমু",roman:"ami jaimu",districtId:"sylhet",note:"সিলেটি রূপ (ডেমো)",isDemo:true},
  {id:"v-fani",conceptId:"pani",wordBn:"ফানি",roman:"fani",districtId:"chattogram",note:"চাটগাঁইয়া রূপ (ডেমো)",isDemo:true},
  {id:"v-hani",conceptId:"pani",wordBn:"হানি",roman:"hani",districtId:"noakhali",note:"নোয়াখালীর রূপ (ডেমো)",endangered:true,isDemo:true},
  {id:"v-pola",conceptId:"chele",wordBn:"পোলা",roman:"pola",districtId:"barishal",note:"বরিশালের রূপ (ডেমো)",isDemo:true},
  {id:"v-puya",conceptId:"chele",wordBn:"পুয়া",roman:"puya",districtId:"sylhet",note:"সিলেটি রূপ (ডেমো)",isDemo:true},
  {id:"v-fuya",conceptId:"chele",wordBn:"ফুয়া",roman:"fuya",districtId:"chattogram",note:"চাটগাঁইয়া রূপ (ডেমো)",endangered:true,isDemo:true},
  {id:"v-maiya",conceptId:"meye",wordBn:"মাইয়া",roman:"maiya",districtId:"dhaka",note:"কথ্য রূপ (ডেমো)",isDemo:true},
  {id:"v-furi",conceptId:"meye",wordBn:"ফুরি",roman:"furi",districtId:"sylhet",note:"সিলেটি রূপ (ডেমো)",isDemo:true},
  {id:"v-teka",conceptId:"taka",wordBn:"টেকা",roman:"teka",districtId:"sylhet",note:"সিলেটি রূপ (ডেমো)",isDemo:true},
  {id:"v-ohon",conceptId:"ekhon",wordBn:"অহন",roman:"ohon",districtId:"dhaka",note:"ঢাকাইয়া কথ্য (ডেমো)",endangered:true,isDemo:true},
];
const demoRec = (id:string,variantId:string,voiceType:"dada"|"dadi",name:string,votes:number): Recording => ({
  id,variantId,voiceType,speakerName:name,ageGroup:"elder",gender:voiceType==="dada"?"male":"female",
  occupation:"কৃষক",generation:"grandparent",status:"approved",votes,isDemo:true,createdAt:"2026-12-17T00:00:00.000Z",
});
export const recordings: Recording[] = [
  demoRec("r1","v-jamu","dada","ডেমো দাদা (ঢাকা)",12), demoRec("r2","v-jamu","dadi","ডেমো দাদি (ঢাকা)",9),
  demoRec("r3","v-jaimu","dada","ডেমো দাদা (সিলেট)",15), demoRec("r4","v-jaimu","dadi","ডেমো দাদি (সিলেট)",11),
  demoRec("r5","v-fani","dada","ডেমো দাদা (চট্টগ্রাম)",8), demoRec("r6","v-hani","dadi","ডেমো দাদি (নোয়াখালী)",6),
  demoRec("r7","v-pola","dada","ডেমো দাদা (বরিশাল)",7), demoRec("r8","v-puya","dadi","ডেমো দাদি (সিলেট)",10),
  demoRec("r9","v-fuya","dada","ডেমো দাদা (চট্টগ্রাম)",5), demoRec("r10","v-maiya","dadi","ডেমো দাদি (ঢাকা)",13),
  demoRec("r11","v-furi","dadi","ডেমো দাদি (সিলেট)",9), demoRec("r12","v-teka","dada","ডেমো দাদা (সিলেট)",4),
  demoRec("r13","v-ohon","dada","ডেমো দাদা (ঢাকা)",6),
];
export const defaultSettings: SiteSettings = {
  facebook:"",youtube:"",instagram:"",tiktok:"",whatsapp:"",
  featuredConceptIds:["ami-jabo","pani","chele"],
  flags:{ar:false,aiDialectGuess:false,aiTranslator:false},
};
export const indigenousLanguages = [
  {id:"chakma",nameBn:"চাকমা",nameEn:"Chakma",regionBn:"রাঙ্গামাটি, খাগড়াছড়ি, বান্দরবান",noteBn:"নিজস্ব বর্ণমালা ও সাহিত্য রয়েছে।"},
  {id:"marma",nameBn:"মারমা",nameEn:"Marma",regionBn:"বান্দরবান, খাগড়াছড়ি, রাঙ্গামাটি",noteBn:"বর্মী লিপি-ভিত্তিক লেখা প্রচলিত।"},
  {id:"garo",nameBn:"গারো (আচিক)",nameEn:"Garo (A'chik)",regionBn:"নেত্রকোণা, শেরপুর, টাঙ্গাইল",noteBn:"মাতৃবংশীয় সমাজব্যবস্থার জন্য পরিচিত।"},
  {id:"tripura",nameBn:"ত্রিপুরা (ককবরক)",nameEn:"Tripura (Kokborok)",regionBn:"খাগড়াছড়ি, রাঙ্গামাটি",noteBn:"পার্বত্য অঞ্চলের অন্যতম ভাষা।"},
  {id:"santali",nameBn:"সাঁওতালি",nameEn:"Santali",regionBn:"রাজশাহী, দিনাজপুর, ঠাকুরগাঁও",noteBn:"অল চিকি লিপি রয়েছে।"},
  {id:"hajong",nameBn:"হাজং",nameEn:"Hajong",regionBn:"নেত্রকোণা, শেরপুর",noteBn:"সীমান্তবর্তী অঞ্চলের ভাষা।"},
];
export const districtBySlug = (slug:string) => districts.find(d=>d.slug===slug);
export const districtById = (id:string) => districts.find(d=>d.id===id);
export const divisionById = (id:string) => divisions.find(d=>d.id===id);
export const conceptById = (id:string) => concepts.find(c=>c.id===id);
export const variantById = (id:string) => variants.find(v=>v.id===id);
export function districtVoiceCount(districtId:string): number {
  const vids = new Set(variants.filter(v=>v.districtId===districtId).map(v=>v.id));
  return recordings.filter(r=>vids.has(r.variantId)&&r.status==="approved").length;
}
export function searchAll(q:string) {
  const s=q.trim().toLowerCase(); if(!s) return {concepts:[],variants:[],districts:[]};
  return {
    concepts: concepts.filter(c=>[c.textBn,c.textEn,c.banglish].some(x=>x.toLowerCase().includes(s))),
    variants: variants.filter(v=>[v.wordBn,v.roman].some(x=>x.toLowerCase().includes(s))),
    districts: districts.filter(d=>[d.nameBn,d.nameEn].some(x=>x.toLowerCase().includes(s))),
  };
}
export const isSupabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

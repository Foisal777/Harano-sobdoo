import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header, Footer } from "@/components/Chrome";
export const metadata: Metadata = {
  title: "হারানো শব্দ (Harano Shobdo) — বাংলাদেশের কণ্ঠের জীবন্ত আর্কাইভ",
  description: "৮ বিভাগ, ৬৪ জেলা — প্রতিটি পাড়ার নিজের শব্দ, দাদা-দাদির কণ্ঠে। লগইন ছাড়াই শুনুন, রেকর্ড করুন, ভোট দিন।",
  manifest: "/manifest.webmanifest",
  openGraph: { title: "হারানো শব্দ", description: "বাংলাদেশের কণ্ঠের জীবন্ত আর্কাইভ", type: "website", locale: "bn_BD" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#141a33" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&family=Noto+Serif+Bengali:wght@600;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Header />
        <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

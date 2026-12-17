import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header, Footer } from "@/components/Chrome";
import { AuthProvider } from "@/components/AuthProvider";
export const metadata: Metadata = {
  title: { default: "হারানো শব্দ (Harano Shobdo) — বাংলাদেশের কণ্ঠের জীবন্ত আর্কাইভ", template: "%s · হারানো শব্দ" },
  description: "৮ বিভাগ, ৬৪ জেলা — প্রতিটি পাড়ার নিজের শব্দ, দাদা-দাদির কণ্ঠে। লগইন ছাড়াই শুনুন, রেকর্ড করুন, ভোট দিন; Google login করলে নাম leaderboard-এ উঠবে।",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  keywords: ["হারানো শব্দ","আঞ্চলিক ভাষা","বাংলাদেশ","উপভাষা","কণ্ঠ আর্কাইভ","Harano Shobdo"],
  openGraph: { title: "হারানো শব্দ (Harano Shobdo)", description: "বাংলাদেশের কণ্ঠের জীবন্ত আর্কাইভ — পাড়ায় পাড়ায় আলাদা শব্দ, দাদা-দাদির কণ্ঠে।",
    type: "website", locale: "bn_BD", siteName: "হারানো শব্দ" },
  twitter: { card: "summary_large_image", title: "হারানো শব্দ", description: "বাংলাদেশের কণ্ঠের জীবন্ত আর্কাইভ" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#141a33" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router layout: সব পেজের জন্য গ্লোবাল ফন্ট */}
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
        <Header />
        <main id="main" className="max-w-6xl mx-auto px-4 py-6">{children}</main>
        <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}

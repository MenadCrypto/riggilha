import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Riggilha — منصة بيع المنتجات الرقمية للوطن العربي",
  description:
    "Riggilha منصة عربية لبيع المنتجات الرقمية: متجر جاهز، دفع بمدى وفوري وزين كاش، تسليم فوري على واتساب، وفاتورة ضريبية متوافقة مع الزكاة والضريبة.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}

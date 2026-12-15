import Link from "next/link";
import { currentAffiliate, currentSeller } from "@/lib/auth";
import { Logo } from "./ui";

export default async function SiteHeader() {
  const seller = await currentSeller();
  const affiliate = seller ? null : await currentAffiliate();
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex">
            <Link href="/explore" className="hover:text-mint">استكشف المنتجات</Link>
            <Link href="/#features" className="hover:text-mint">لماذا Riggilha</Link>
            <Link href="/#payments" className="hover:text-mint">المدفوعات</Link>
            <Link href="/affiliate" className="hover:text-mint">التسويق بالعمولة</Link>
            <Link href="/#pricing" className="hover:text-mint">الاشتراك والعمولة</Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/library" className="hidden text-sm font-semibold text-slate-300 hover:text-mint sm:block">
            مشترياتي
          </Link>
          {seller ? (
            <>
              {seller.role === "admin" && (
                <Link href="/admin" className="hidden text-sm font-bold text-gold hover:underline sm:block">
                  الإدارة
                </Link>
              )}
              <Link href="/dashboard" className="btn-primary">لوحة التحكم</Link>
            </>
          ) : affiliate ? (
            <Link href="/partner" className="btn-primary">لوحة المسوّق</Link>
          ) : (
            <>
              <Link href="/login" className="hidden text-sm font-semibold text-slate-300 hover:text-mint sm:block">
                دخول
              </Link>
              <Link href="/signup" className="btn-primary">ابدأ البيع مجانًا</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

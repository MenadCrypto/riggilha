import Link from "next/link";
import { logoutAction } from "@/lib/actions";
import { requireSeller } from "@/lib/auth";
import { Logo } from "@/components/ui";

const links = [
  { href: "/dashboard", label: "نظرة عامة", icon: "📊" },
  { href: "/dashboard/products", label: "المنتجات", icon: "📦" },
  { href: "/dashboard/orders", label: "الطلبات", icon: "🧾" },
  { href: "/dashboard/discounts", label: "أكواد الخصم", icon: "🏷️" },
  { href: "/dashboard/affiliates", label: "التسويق بالعمولة", icon: "💸" },
  { href: "/dashboard/payouts", label: "الأرباح والسحب", icon: "💰" },
  { href: "/dashboard/verify", label: "التحقق من الهوية", icon: "🪪" },
  { href: "/dashboard/settings", label: "إعدادات المتجر", icon: "⚙️" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const seller = await requireSeller();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-line/60 bg-night/60 p-5 lg:sticky lg:top-0 lg:h-screen lg:border-l lg:border-b-0">
        <Logo size="sm" />
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-ink/50 p-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl text-sm font-black text-ink" style={{ background: seller.color }}>
            {seller.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{seller.name}</p>
            <p className="truncate text-[11px] text-slate-400">@{seller.handle}</p>
          </div>
        </div>
        <nav className="mt-5 space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <span>{l.icon}</span> {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 space-y-1 border-t border-line/60 pt-4">
          {seller.role === "admin" && (
            <Link href="/admin" className="block rounded-xl px-3 py-2 text-xs font-bold text-gold hover:bg-gold/10">
              🛡️ لوحة الإدارة
            </Link>
          )}
          <Link href={`/store/${seller.handle}`} className="block rounded-xl px-3 py-2 text-xs text-slate-400 hover:text-mint">
            ↗ عرض متجري
          </Link>
          <Link href="/" className="block rounded-xl px-3 py-2 text-xs text-slate-400 hover:text-mint">
            ← الصفحة الرئيسية
          </Link>
          <form action={logoutAction}>
            <button className="w-full rounded-xl px-3 py-2 text-start text-xs text-rose-300 hover:bg-rose-500/10">تسجيل الخروج</button>
          </form>
        </div>
      </aside>
      <main className="p-5 lg:p-8">{children}</main>
    </div>
  );
}

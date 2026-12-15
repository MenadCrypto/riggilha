import Link from "next/link";
import { logoutAction } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { Logo } from "@/components/ui";

const links = [
  { href: "/admin", label: "نظرة عامة", icon: "🛡️" },
  { href: "/admin/sellers", label: "المتاجر", icon: "🏪" },
  { href: "/admin/orders", label: "كل الطلبات", icon: "🧾" },
  { href: "/admin/products", label: "كل المنتجات", icon: "📦" },
  { href: "/admin/affiliates", label: "المسوّقون بالعمولة", icon: "🤝" },
  { href: "/admin/verifications", label: "التحقق من الهوية", icon: "🪪" },
  { href: "/admin/settings", label: "إعدادات المنصة", icon: "⚙️" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const settings = (await readDB()).settings;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-line/60 bg-night/60 p-5 lg:sticky lg:top-0 lg:h-screen lg:border-l lg:border-b-0">
        <Logo size="sm" />
        <div className="mt-5 rounded-2xl border border-gold/30 bg-gold/10 p-3">
          <p className="text-[10px] font-bold text-gold">لوحة الإدارة</p>
          <p className="mt-1 truncate text-sm font-bold text-white">{admin.name}</p>
          <p className="truncate text-[11px] text-slate-400" dir="ltr">{admin.email}</p>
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
          <Link href="/dashboard" className="block rounded-xl px-3 py-2 text-xs text-slate-400 hover:text-mint">
            ↗ لوحة البائع
          </Link>
          <Link href="/" className="block rounded-xl px-3 py-2 text-xs text-slate-400 hover:text-mint">
            ← الصفحة الرئيسية
          </Link>
          <form action={logoutAction}>
            <button className="w-full rounded-xl px-3 py-2 text-start text-xs text-rose-300 hover:bg-rose-500/10">
              تسجيل الخروج
            </button>
          </form>
        </div>

        <p className="mt-6 text-[10px] leading-5 text-slate-500">
          دعم المنصة: {settings.contactEmail}
          <br />
          <span dir="ltr">{settings.contactWhatsapp}</span>
        </p>
      </aside>
      <main className="p-5 lg:p-8">{children}</main>
    </div>
  );
}

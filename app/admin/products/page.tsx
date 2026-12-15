import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { adminDeleteProductAction, adminToggleProductAction } from "@/lib/actions";
import { Badge, Empty } from "@/components/ui";
import { date, money, num } from "@/lib/format";

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireAdmin();
  const { q, status } = await searchParams;
  const db = await readDB();
  const term = (q ?? "").trim().toLowerCase();

  const products = db.products
    .filter((p) => (status ? p.status === status : true))
    .filter((p) => (term ? p.title.toLowerCase().includes(term) : true));

  return (
    <div>
      <h1 className="text-2xl font-black text-white">كل المنتجات</h1>
      <p className="muted mt-1">
        {num(db.products.length)} منتج على المنصة ({num(db.products.filter((p) => p.status === "published").length)} منشور).
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <form className="flex gap-2" action="/admin/products">
          <input name="q" defaultValue={q} className="field w-56" placeholder="ابحث بعنوان المنتج" />
          {status && <input type="hidden" name="status" value={status} />}
          <button className="btn-ghost px-4">بحث</button>
        </form>
        <Link href="/admin/products" className={`chip ${!status ? "border-mint/50 text-mint" : ""}`}>الكل</Link>
        <Link href="/admin/products?status=published" className={`chip ${status === "published" ? "border-mint/50 text-mint" : ""}`}>
          منشور
        </Link>
        <Link href="/admin/products?status=draft" className={`chip ${status === "draft" ? "border-gold/50 text-gold" : ""}`}>
          مسودة
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-6">
          <Empty title="لا منتجات مطابقة" note="جرّب كلمة بحث أخرى." />
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">المنتج</th>
                <th className="p-3 text-right font-bold">المتجر</th>
                <th className="p-3 text-right font-bold">السعر</th>
                <th className="p-3 text-right font-bold">المبيعات</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">أضيف</th>
                <th className="p-3 text-right font-bold">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const seller = db.sellers.find((s) => s.id === p.sellerId);
                return (
                  <tr key={p.id} className="border-b border-line/60 last:border-0">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <span className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-base ${p.gradient}`}>
                          {p.emoji}
                        </span>
                        <div className="min-w-0">
                          <Link href={`/p/${p.slug}`} className="block max-w-[220px] truncate font-bold text-white hover:text-mint">
                            {p.title}
                          </Link>
                          <p className="text-[10px] text-slate-500">{p.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-xs text-slate-300">{seller?.name ?? "—"}</td>
                    <td className="p-3 font-bold text-white">{money(p.price, p.currency)}</td>
                    <td className="p-3 text-xs text-slate-300">{num(p.sales)}</td>
                    <td className="p-3">
                      <Badge tone={p.status === "published" ? "mint" : "slate"}>
                        {p.status === "published" ? "منشور" : "مسودة"}
                      </Badge>
                    </td>
                    <td className="p-3 text-xs text-slate-400">{date(p.createdAt)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <form action={adminToggleProductAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-mint/50 hover:text-mint">
                            {p.status === "published" ? "إخفاء" : "نشر"}
                          </button>
                        </form>
                        <form action={adminDeleteProductAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500/50">
                            حذف
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

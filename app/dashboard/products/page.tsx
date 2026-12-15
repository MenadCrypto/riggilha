import Link from "next/link";
import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { deleteProductAction, toggleProductAction } from "@/lib/actions";
import { Badge, Empty } from "@/components/ui";
import { money, num } from "@/lib/format";

export default async function ProductsPage() {
  const seller = await requireSeller();
  const products = (await readDB()).products.filter((p) => p.sellerId === seller.id);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">المنتجات</h1>
          <p className="muted mt-1">{products.length} منتج في متجرك.</p>
        </div>
        <Link href="/dashboard/products/new" className="btn-primary">+ منتج جديد</Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-6">
          <Empty
            title="لا منتجات بعد"
            note="أضف أول منتج رقمي وابدأ البيع. يستغرق الأمر دقيقتين."
            action={<Link href="/dashboard/products/new" className="btn-primary">أضف منتجًا</Link>}
          />
        </div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-white/[0.02] text-[11px] text-slate-400">
              <tr>
                <th className="p-3 text-right font-bold">المنتج</th>
                <th className="p-3 text-right font-bold">السعر</th>
                <th className="p-3 text-right font-bold">المبيعات</th>
                <th className="p-3 text-right font-bold">الإيراد</th>
                <th className="p-3 text-right font-bold">الحالة</th>
                <th className="p-3 text-right font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-line/60 last:border-0">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-lg ${p.gradient}`}>{p.emoji}</span>
                      <div className="min-w-0">
                        <Link href={`/p/${p.slug}`} className="block max-w-[220px] truncate font-bold text-white hover:text-mint">{p.title}</Link>
                        <p className="text-[10px] text-slate-500">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-slate-200">{money(p.price, p.currency)}</td>
                  <td className="p-3 text-slate-300">{num(p.sales)}</td>
                  <td className="p-3 font-bold text-mint">{money(p.income, p.currency)}</td>
                  <td className="p-3">
                    <Badge tone={p.status === "published" ? "mint" : "slate"}>
                      {p.status === "published" ? "منشور" : "مسودة"}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/dashboard/products/${p.id}`} className="rounded-lg border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-mint/50 hover:text-mint">
                        تعديل
                      </Link>
                      <form action={toggleProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-gold/50 hover:text-gold">
                          {p.status === "published" ? "إخفاء" : "نشر"}
                        </button>
                      </form>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500/50">حذف</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

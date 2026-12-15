import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { Empty } from "@/components/ui";
import { purchaseIds } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { date, money, statusLabel } from "@/lib/format";

export default async function Library() {
  const ids = await purchaseIds();
  const db = await readDB();
  const orders = ids
    .map((id) => db.orders.find((o) => o.id === id))
    .filter(Boolean)
    .reverse();

  return (
    <div>
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-5 py-12">
        <h1 className="text-3xl font-black text-white">مشترياتي</h1>
        <p className="muted mt-1">كل ما اشتريته على Riggilha في هذا المتصفح. رابطان التحميل مفاتيح الترخيص محفوظة هنا.</p>

        {orders.length === 0 ? (
          <div className="mt-8">
            <Empty
              title="لا مشتريات بعد"
              note="عندما تشتري منتجًا رقميًا سيظهر هنا مع رابط التحميل ومفتاح الترخيص."
              action={<Link href="/explore" className="btn-primary">تصفّح المنتجات</Link>}
            />
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            {orders.map((o) => {
              if (!o) return null;
              const product = db.products.find((p) => p.id === o.productId);
              const seller = db.sellers.find((s) => s.id === o.sellerId);
              return (
                <div key={o.id} className="card flex flex-wrap items-center gap-4 p-5">
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-2xl ${product?.gradient ?? ""}`}>
                    {product?.emoji ?? "📦"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-white">{product?.title ?? "منتج"}</p>
                    <p className="text-[11px] text-slate-400">{seller?.name} · {date(o.createdAt)} · {statusLabel[o.status]}</p>
                    {o.status === "paid" && (
                      <p className="mt-1 truncate font-mono text-[11px] text-mint">{o.licenseKey}</p>
                    )}
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-black text-white">{money(o.amount + o.vat, o.currency)}</p>
                    <div className="mt-2 flex gap-2">
                      {o.status === "paid" && product && (
                        <a href={product.fileUrl} target="_blank" rel="noreferrer" className="btn-primary px-4 py-2 text-xs">تحميل</a>
                      )}
                      <Link href={`/receipt/${o.id}`} className="btn-ghost px-4 py-2 text-xs">التفاصيل</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

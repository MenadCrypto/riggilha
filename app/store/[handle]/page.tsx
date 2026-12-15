import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import ProductCard from "@/components/product-card";
import { readDB } from "@/lib/db";
import { num } from "@/lib/format";

export default async function StorePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const db = await readDB();
  const seller = db.sellers.find((s) => s.handle === handle);
  if (!seller) notFound();
  const products = db.products.filter((p) => p.sellerId === seller.id && p.status === "published");
  const orders = db.orders.filter((o) => o.sellerId === seller.id && o.status === "paid");

  return (
    <div>
      <SiteHeader />
      <div className="relative border-b border-line/60" style={{ background: `linear-gradient(180deg, ${seller.color}22, transparent)` }}>
        <div className="mx-auto max-w-7xl px-5 py-14">
          <div className="flex flex-wrap items-center gap-5">
            <span className="grid h-20 w-20 place-items-center rounded-3xl text-3xl font-black text-ink" style={{ background: seller.color }}>
              {seller.name.slice(0, 1)}
            </span>
            <div>
              <h1 className="text-3xl font-black text-white">{seller.name} <span className="align-middle text-xs font-bold text-mint">✓ موثّق</span></h1>
              <p className="mt-1 text-sm text-slate-400">@{seller.handle}</p>
            </div>
          </div>
          <p className="muted mt-5 max-w-2xl text-sm">{seller.bio}</p>
          <div className="mt-6 flex flex-wrap gap-6 text-xs text-slate-300">
            <span><b className="text-white">{num(products.length)}</b> منتج</span>
            <span><b className="text-white">{num(orders.length)}</b> عملية بيع</span>
            <span><b className="text-white">{seller.vatEnabled ? "فاتورة ضريبية متاحة" : "فاتورة عادية"}</b></span>
            <span>يبيع بعملة <b className="text-white">{seller.currency}</b></span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <h2 className="text-xl font-black text-white">منتجات المتجر</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        {products.length === 0 && (
          <div className="card mt-5 p-12 text-center text-slate-400">لا توجد منتجات منشورة بعد.</div>
        )}
      </div>
    </div>
  );
}

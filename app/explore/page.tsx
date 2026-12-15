import Link from "next/link";
import SiteHeader from "@/components/site-header";
import ProductCard from "@/components/product-card";
import { readDB } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";

export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q = "", cat = "" } = await searchParams;
  const db = await readDB();
  const sellers = new Map(db.sellers.map((s) => [s.id, s]));

  let products = db.products.filter((p) => p.status === "published");
  if (cat) products = products.filter((p) => p.category === cat);
  if (q) {
    const needle = q.toLowerCase();
    products = products.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.summary.toLowerCase().includes(needle) ||
        p.tags.some((t) => t.includes(q)),
    );
  }
  products.sort((a, b) => b.sales - a.sales);

  return (
    <div>
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-5 py-10">
        <h1 className="text-3xl font-black text-white sm:text-4xl">استكشف المنتجات الرقمية</h1>
        <p className="muted mt-2">كتب، دورات، قوالب، خطوط عربية، وأكواد جاهزة من بائعين عرب.</p>

        <form className="mt-6 flex flex-wrap gap-3" action="/explore">
          <input name="q" defaultValue={q} className="field max-w-sm" placeholder="ابحث عن منتج…" />
          {cat && <input type="hidden" name="cat" value={cat} />}
          <button className="btn-primary">بحث</button>
          {(q || cat) && (
            <Link href="/explore" className="btn-ghost">مسح</Link>
          )}
        </form>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={`/explore${q ? `?q=${encodeURIComponent(q)}` : ""}`} className={`chip ${!cat ? "border-mint/50 text-mint" : ""}`}>
            الكل
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/explore?cat=${encodeURIComponent(c)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`chip ${cat === c ? "border-mint/50 text-mint" : ""}`}
            >
              {c}
            </Link>
          ))}
        </div>

        <p className="mt-8 text-xs text-slate-400">{products.length} منتج متاح</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} store={sellers.get(p.sellerId)?.name} />
          ))}
        </div>
        {products.length === 0 && (
          <div className="card mt-6 p-12 text-center text-slate-400">لا توجد نتائج مطابقة. جرّب كلمة أخرى.</div>
        )}
      </div>
    </div>
  );
}

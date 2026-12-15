import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import ProductCard from "@/components/product-card";
import { Badge } from "@/components/ui";
import { readDB } from "@/lib/db";
import { date, money, num } from "@/lib/format";

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}) {
  const { slug } = await params;
  const { ref } = await searchParams;
  const refCode = (ref ?? "").trim().toUpperCase();
  const db = await readDB();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) notFound();
  const seller = db.sellers.find((s) => s.id === product.sellerId)!;
  const reviews = db.reviews.filter((r) => r.productId === product.id);
  const related = db.products
    .filter((p) => p.id !== product.id && p.status === "published" && p.category === product.category)
    .slice(0, 4);
  const vat = seller.vatEnabled ? Math.round(product.price * 0.15) : 0;

  return (
    <div>
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <nav className="text-xs text-slate-500">
          <Link href="/explore" className="hover:text-mint">المنتجات</Link> / <span>{product.category}</span> /{" "}
          <span className="text-slate-300">{product.title}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className={`grid h-72 place-items-center rounded-3xl border border-line bg-gradient-to-br ${product.gradient}`}>
              <span className="text-8xl drop-shadow-lg">{product.emoji}</span>
            </div>

            <h1 className="mt-7 text-3xl font-black text-white">{product.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              <Badge tone="slate">{product.category}</Badge>
              <span className="text-slate-400">بواسطة <Link href={`/store/${seller.handle}`} className="font-bold text-mint hover:underline">{seller.name}</Link></span>
              <span className="text-gold">★ {product.rating.toFixed(1)} ({num(product.reviewCount)} تقييم)</span>
              <span className="text-slate-500">{num(product.sales)} عملية بيع</span>
            </div>

            <div className="card mt-6 p-6">
              <h2 className="text-lg font-black text-white">عن المنتج</h2>
              <p className="muted mt-3">{product.description}</p>
              <p className="mt-3 text-sm text-slate-400">{product.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {product.tags.map((t) => <span key={t} className="chip">✓ {t}</span>)}
              </div>
            </div>

            <div className="card mt-5 p-6">
              <h2 className="text-lg font-black text-white">ما ستحصل عليه</h2>
              <ul className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                {[
                  "رابط تحميل فوري بعد الدفع",
                  "مفتاح ترخيص شخصي",
                  `الملف: ${product.fileName}`,
                  "تحديثات مجانية مدى الحياة",
                  "دعم عربي عبر واتساب",
                  "فاتورة ضريبية عند الطلب",
                ].map((x) => (
                  <li key={x} className="flex items-start gap-2">
                    <span className="text-mint">✓</span> {x}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card mt-5 p-6">
              <h2 className="text-lg font-black text-white">تقييمات المشترين ({reviews.length})</h2>
              <div className="mt-4 space-y-4">
                {reviews.length === 0 && <p className="muted">لا توجد تقييمات بعد. كن أول من يقيّم.</p>}
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-line bg-ink/40 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-white">{r.author} <span className="text-[11px] font-normal text-slate-500">· {r.country}</span></p>
                      <span className="text-xs text-gold">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-6 text-slate-300">{r.body}</p>
                    <p className="mt-1 text-[10px] text-slate-500">{date(r.createdAt)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* buy box */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black text-white">{money(product.price, product.currency)}</span>
                {product.compareAt && (
                  <span className="pb-1 text-sm text-slate-500 line-through">{money(product.compareAt, product.currency)}</span>
                )}
              </div>
              {vat > 0 && (
                <p className="mt-1 text-[11px] text-slate-400">+ {money(vat, product.currency)} ضريبة قيمة مضافة (١٥٪)</p>
              )}
              <Link
                href={`/checkout/${product.id}${refCode ? `?ref=${encodeURIComponent(refCode)}` : ""}`}
                className="btn-primary mt-5 w-full py-3.5 text-base"
              >
                اشترِ الآن — تحميل فوري
              </Link>
              <a
                href={`https://wa.me/${seller.whatsapp.replace(/[^\d]/g, "")}?text=${encodeURIComponent(`استفسار عن: ${product.title}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost mt-2 w-full"
              >
                اسأل البائع على واتساب
              </a>
              <div className="mt-5 space-y-2.5 text-xs text-slate-400">
                {["دفع آمن بمدى وفيزا", "تقسيط على ٤ دفعات بتابي", "استرجاع خلال ٧ أيام", "تحميل فوري بعد الدفع"].map((x) => (
                  <p key={x} className="flex items-center gap-2"><span className="text-mint">●</span>{x}</p>
                ))}
              </div>
            </div>

            <div className="card mt-4 p-5">
              <p className="text-xs font-bold text-slate-400">البائع</p>
              <Link href={`/store/${seller.handle}`} className="mt-3 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl font-black text-ink" style={{ background: seller.color }}>
                  {seller.name.slice(0, 1)}
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{seller.name}</p>
                  <p className="text-[11px] text-slate-400">@{seller.handle} · متجر موثّق</p>
                </div>
              </Link>
              <p className="muted mt-3 text-xs">{seller.bio}</p>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-black text-white">منتجات مشابهة</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { Badge } from "@/components/ui";
import { readDB } from "@/lib/db";
import { emailEnabled } from "@/lib/email";
import { dateTime, methodLabel, money, statusLabel } from "@/lib/format";

export default async function Receipt({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDB();
  const order = db.orders.find((o) => o.id === id);
  if (!order) notFound();
  const product = db.products.find((p) => p.id === order.productId)!;
  const seller = db.sellers.find((s) => s.id === order.sellerId)!;
  const paid = order.status === "paid";
  const mailed = emailEnabled();

  return (
    <div>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <div className="card overflow-hidden">
          <div className={`p-8 text-center ${paid ? "bg-gradient-to-b from-mint/15 to-transparent" : "bg-gradient-to-b from-gold/15 to-transparent"}`}>
            <span className="grid mx-auto h-16 w-16 place-items-center rounded-full text-3xl" style={{ background: paid ? "rgba(38,208,163,.2)" : "rgba(233,185,73,.2)" }}>
              {paid ? "✓" : "⏳"}
            </span>
            <h1 className="mt-4 text-2xl font-black text-white">
              {paid ? "تم الدفع — منتجك جاهز" : "بانتظار تأكيد التحويل"}
            </h1>
            <p className="muted mt-2">
              {paid
                ? mailed
                  ? "أرسلنا رابط التحميل ومفتاح الترخيص إلى بريدك. يمكنك التحميل الآن."
                  : "طلبك مكتمل. احفظ هذا الرابط، ويمكنك التحميل الآن."
                : "رفعنا طلبك إلى البائع. بعد مراجعة الإيصال يصبح التحميل متاحًا وتصلك رسالة."}
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Badge tone={paid ? "mint" : "gold"}>{statusLabel[order.status]}</Badge>
              <Badge tone="slate">{methodLabel[order.method]}</Badge>
              <Badge tone="slate">{order.number}</Badge>
            </div>
          </div>

          <div className="border-t border-line p-6">
            <div className="flex items-center gap-4">
              <span className={`grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br text-3xl ${product.gradient}`}>{product.emoji}</span>
              <div className="flex-1">
                <Link href={`/p/${product.slug}`} className="font-bold text-white hover:text-mint">{product.title}</Link>
                <p className="text-xs text-slate-400">من {seller.name} · {product.fileName}</p>
              </div>
              <span className="font-black text-white">{money(order.amount + order.vat, order.currency)}</span>
            </div>

            {paid && (
              <div className="mt-6 rounded-2xl border border-mint/30 bg-mint/5 p-5">
                <p className="text-xs font-bold text-mint">مفتاح الترخيص</p>
                <p className="mt-2 select-all rounded-xl bg-ink/70 px-4 py-3 text-center font-mono text-sm tracking-widest text-white">
                  {order.licenseKey}
                </p>
                <a href={product.fileUrl} className="btn-primary mt-3 w-full" target="_blank" rel="noreferrer">
                  ⬇ تحميل الملف الآن
                </a>
                <p className="mt-2 text-center text-[10px] text-slate-500">
                  حد التحميل: ١٠ مرات · المفتاح مرتبط ببريدك
                  {mailed ? " · نسخة على بريدك" : ""}
                </p>
              </div>
            )}

            <div className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
              {[
                ["المشتري", order.buyerName],
                ["البريد", order.buyerEmail],
                ["الدولة", order.buyerCountry],
                ["التاريخ", dateTime(order.createdAt)],
                ["السعر", money(order.amount, order.currency)],
                ["الضريبة", money(order.vat, order.currency)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-xl border border-line bg-ink/40 px-3 py-2">
                  <span className="text-xs text-slate-400">{k}</span>
                  <span className="text-xs font-bold text-slate-200">{v}</span>
                </div>
              ))}
            </div>

            {order.discountCode && (
              <p className="mt-3 text-center text-[11px] text-gold">طُبّق كود الخصم {order.discountCode}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/invoice/${order.id}`} className="btn-ghost flex-1">🧾 عرض الفاتورة</Link>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`اشتريت ${product.title} من ${seller.name} على Riggilha ✓`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost flex-1"
              >
                شارك على واتساب
              </a>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link href="/explore" className="btn-ghost flex-1">اكتشف منتجات أخرى</Link>
              <Link href="/library" className="btn-ghost flex-1">مشترياتي</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

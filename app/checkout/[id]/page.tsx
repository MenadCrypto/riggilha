import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import { checkoutAction } from "@/lib/actions";
import { readDB } from "@/lib/db";
import { money } from "@/lib/format";
import { paymentsConfigured } from "@/lib/payments";
import { PAYMENT_METHODS } from "@/lib/types";

export default async function Checkout({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ref?: string }>;
}) {
  const { id } = await params;
  const { error, ref } = await searchParams;
  const refCode = (ref ?? "").trim().toUpperCase();
  const db = await readDB();
  const product = db.products.find((p) => p.id === id);
  if (!product) notFound();
  const seller = db.sellers.find((s) => s.id === product.sellerId)!;
  const vat = seller.vatEnabled ? Math.round(product.price * 0.15) : 0;
  const total = product.price + vat;
  const livePayments = paymentsConfigured();

  return (
    <div>
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-5 py-10">
        <Link href={`/p/${product.slug}`} className="text-xs text-slate-400 hover:text-mint">← رجوع للمنتج</Link>
        <h1 className="mt-3 text-3xl font-black text-white">إتمام الشراء</h1>
        <p className="muted mt-1">دفع آمن. تستلم الرابط ومفتاح الترخيص بعد الدفع مباشرة.</p>

        {error === "fields" && (
          <div className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
            اكتب الاسم والبريد الإلكتروني لإكمال الطلب.
          </div>
        )}

        {error === "payment" && (
          <div className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
            تعذّر فتح صفحة الدفع. لم يُخصم أي مبلغ. جرّب مرة أخرى أو اختر التحويل البنكي.
          </div>
        )}

        <form action={checkoutAction} className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <input type="hidden" name="productId" value={product.id} />
          {refCode && <input type="hidden" name="ref" value={refCode} />}

          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="text-lg font-black text-white">بيانات المشتري</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">الاسم الكامل</label>
                  <input name="buyerName" className="field" placeholder="مثال: نورة القحطاني" required />
                </div>
                <div>
                  <label className="label">البريد الإلكتروني</label>
                  <input name="buyerEmail" type="email" className="field" placeholder="you@example.com" required />
                </div>
                <div>
                  <label className="label">الدولة</label>
                  <select name="buyerCountry" className="field" defaultValue="الجزائر">
                    {["الجزائر", "المغرب", "تونس", "ليبيا", "موريتانيا", "السعودية", "الإمارات", "مصر", "الكويت", "قطر", "البحرين", "عمان", "الأردن", "العراق", "السودان", "اليمن", "لبنان", "سوريا", "فلسطين", "جيبوتي"].map((c) => (
                      <option key={c} className="bg-ink">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">كود الخصم (اختياري)</label>
                  <input name="discountCode" className="field" placeholder="WELCOME10" />
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-black text-white">طريقة الدفع</h2>
              <p className="text-xs text-slate-400">كل الطرق المحلية مدعومة. اختر الأنسب لجمهورك.</p>
              <div className="mt-4 grid gap-2.5">
                {PAYMENT_METHODS.map((m, i) => (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-ink/40 p-3.5 transition hover:border-mint/40 has-[:checked]:border-mint has-[:checked]:bg-mint/10"
                  >
                    <input type="radio" name="method" value={m.id} defaultChecked={i === 0} className="accent-mint" />
                    <span className="text-lg">{m.icon}</span>
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-white">{m.label}</span>
                      <span className="block text-[11px] text-slate-400">{m.note} · {m.countries}</span>
                    </span>
                    <span className={`text-[10px] font-bold ${m.instant ? "text-mint" : "text-gold"}`}>
                      {m.instant ? "فوري" : "مراجعة"}
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-4 rounded-xl border border-line bg-white/[0.03] p-3 text-[11px] leading-6 text-slate-400">
                {livePayments
                  ? "الدفع مشفّر ويُعالج عبر بوابة Tap. تنتقل إلى صفحة دفع آمنة، وبعد النجاح يعود بك المتصفح لإيصال الطلب."
                  : "ملاحظة: هذا إصدار تجريبي. لا يتم سحب أي مبلغ حقيقي. أضف مفتاح بوابة الدفع في متغيرات البيئة لتفعيل الدفع الحقيقي."}
              </p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <h2 className="text-sm font-bold text-slate-400">ملخص الطلب</h2>
              <div className="mt-4 flex items-center gap-3">
                <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-2xl ${product.gradient}`}>{product.emoji}</span>
                <div>
                  <p className="text-sm font-bold text-white">{product.title}</p>
                  <p className="text-[11px] text-slate-400">{seller.name}</p>
                </div>
              </div>
              <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>السعر</span><span>{money(product.price, product.currency)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>ضريبة القيمة المضافة</span><span>{money(vat, product.currency)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>رسوم المنصة (تُحمّل على البائع)</span><span className="text-mint">٠</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-line pt-3 text-base font-black text-white">
                  <span>الإجمالي</span><span className="text-mint">{money(total, product.currency)}</span>
                </div>
              </div>
              <button className="btn-primary mt-5 w-full py-3.5">
                {livePayments ? "الانتقال إلى الدفع الآمن" : "تأكيد الدفع"}
              </button>
              <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">
                بتأكيدك أنت توافق على شروط Riggilha. البيع نهائي للمنتجات الرقمية بعد التحميل.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

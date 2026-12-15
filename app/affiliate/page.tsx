import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { Badge } from "@/components/ui";
import { currentAffiliate, currentSeller } from "@/lib/auth";
import { joinAffiliateAction } from "@/lib/actions";
import { readDB } from "@/lib/db";

export default async function AffiliateLanding({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const affiliate = await currentAffiliate();
  const seller = await currentSeller();
  const { settings } = await readDB();

  return (
    <div>
      <SiteHeader />
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <Badge tone="mint">💸 التسويق بالعمولة</Badge>
          <h1 className="mt-5 text-4xl font-black leading-tight text-white">
            سوّق المنتجات الرقمية
            <span className="block bg-gradient-to-l from-mint to-gold bg-clip-text text-transparent">
              واربح {settings.affiliateCommission}٪ من كل بيع
            </span>
          </h1>
          <p className="muted mt-4">
            انشئ حساب مسوّق مجانًا، خذ رابطك الخاص، وانشره في واتساب أو إنستقرام أو تلغرام. كل عملية شراء تأتي من
            رابطك تُحسب لك تلقائيًا.
          </p>

          <div className="mt-8 space-y-3">
            {[
              ["١", "سجّل حساب مسوّق", "بالاسم والبريد وكلمة المرور. بلا رسوم وبلا شروط."],
              ["٢", "انسخ رابط المنتج", "يظهر لك رابط خاص بك لكل منتج، فيه كودك."],
              ["٣", "اقبض عند البيع", "نضيف عمولتك إلى محفظتك، وتُدفع لك أسبوعيًا."],
            ].map(([n, t, d]) => (
              <div key={n} className="flex items-start gap-3 rounded-2xl border border-line bg-ink/40 p-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mint/15 text-sm font-black text-mint">
                  {n}
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{t}</p>
                  <p className="text-[11px] leading-5 text-slate-400">{d}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 rounded-2xl border border-gold/30 bg-gold/10 p-4 text-[11px] leading-6 text-gold">
            لأصحاب المتاجر: يمكنك تشغيل برنامج عمولة خاص بمنتجاتك وتحديد نسبته بنفسك من لوحة التحكم ← التسويق بالعمولة.
          </p>
        </div>

        <div className="card h-fit p-7">
          {affiliate ? (
            <div className="text-center">
              <p className="text-sm text-slate-300">أنت مسجّل كمسوّق.</p>
              <p className="mt-2 font-mono text-lg font-black text-mint">{affiliate.code}</p>
              <Link href="/partner" className="btn-primary mt-5 w-full py-3">
                لوحة المسوّق
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-black text-white">انضم كمسوّق</h2>
              <p className="muted mt-1 text-xs">الحساب مجاني ويعمل فورًا.</p>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {error === "exists"
                    ? "هذا البريد مستخدم بالفعل. سجّل الدخول بدل إنشاء حساب."
                    : "أكمل كل الحقول، وكلمة المرور ٦ أحرف على الأقل."}
                </div>
              )}

              <form action={joinAffiliateAction} className="mt-5 space-y-4">
                <div>
                  <label className="label">الاسم</label>
                  <input name="name" className="field" placeholder="مثال: ياسمين بوزيد" required />
                </div>
                <div>
                  <label className="label">البريد الإلكتروني</label>
                  <input name="email" type="email" className="field text-left" dir="ltr" placeholder="you@example.com" required />
                </div>
                <div>
                  <label className="label">كلمة المرور</label>
                  <input name="password" type="password" minLength={6} className="field" placeholder="••••••••" required />
                </div>
                <button className="btn-primary w-full py-3">إنشاء حساب مسوّق</button>
              </form>

              {seller && (
                <p className="mt-4 text-center text-[11px] text-slate-400">
                  أنت داخل كبائع. برنامجك الخاص في{" "}
                  <Link href="/dashboard/affiliates" className="font-bold text-mint hover:underline">
                    لوحة العمولة
                  </Link>
                  .
                </p>
              )}
              <p className="mt-4 text-center text-xs text-slate-400">
                لديك حساب؟ <Link href="/login" className="font-bold text-mint hover:underline">تسجيل الدخول</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

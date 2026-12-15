import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { changePasswordAction, savePlatformSettingsAction } from "@/lib/actions";
import { emailEnabled } from "@/lib/email";
import { paymentsConfigured } from "@/lib/payments";
import { CURRENCIES } from "@/lib/types";

const errors: Record<string, string> = {
  current: "كلمة المرور الحالية غير صحيحة.",
  short: "كلمة المرور الجديدة يجب أن تكون ٨ أحرف على الأقل.",
  match: "كلمتا المرور الجديدتان غير متطابقتين.",
};

export default async function AdminSettings({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdmin();
  const { saved, error } = await searchParams;
  const { settings } = await readDB();
  const tap = paymentsConfigured();
  const mail = emailEnabled();

  return (
    <div>
      <h1 className="text-2xl font-black text-white">إعدادات المنصة</h1>
      <p className="muted mt-1">بيانات المالك، التواصل، عمولة الأرباح، وأسعار الاشتراك.</p>

      {saved === "1" && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          تم حفظ إعدادات المنصة ✓
        </div>
      )}
      {saved === "password" && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          تم تغيير كلمة المرور ✓
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
          {errors[error] ?? "تعذّر الحفظ."}
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <form action={savePlatformSettingsAction} className="card p-6">
          <h2 className="text-sm font-bold text-slate-300">هوية المنصة والتواصل</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">اسم المالك</label>
              <input name="ownerName" defaultValue={settings.ownerName} className="field" />
            </div>
            <div>
              <label className="label">بريد التواصل</label>
              <input name="contactEmail" type="email" defaultValue={settings.contactEmail} className="field text-left" dir="ltr" />
            </div>
            <div>
              <label className="label">واتساب التواصل</label>
              <input name="contactWhatsapp" defaultValue={settings.contactWhatsapp} className="field text-left" dir="ltr" placeholder="+213xxxxxxxxx" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">عمولة الأرباح الافتراضية (٪)</label>
                <input name="commission" type="number" min={0} max={50} defaultValue={settings.commission} className="field" />
              </div>
              <div>
                <label className="label">عمولة مسوّقي المنصة (٪)</label>
                <input name="affiliateCommission" type="number" min={1} max={50} defaultValue={settings.affiliateCommission} className="field" />
              </div>
              <div>
                <label className="label">سعر الاشتراك الشهري ($)</label>
                <input name="priceMonthly" type="number" min={0} defaultValue={settings.priceMonthly} className="field" />
              </div>
              <div>
                <label className="label">سعر الاشتراك نصف السنوي ($)</label>
                <input name="priceHalfYear" type="number" min={0} defaultValue={settings.priceHalfYear} className="field" />
              </div>
              <div>
                <label className="label">سعر الاشتراك السنوي ($)</label>
                <input name="priceYearly" type="number" min={0} defaultValue={settings.priceYearly} className="field" />
              </div>
              <div>
                <label className="label">العملة الافتراضية</label>
                <select name="defaultCurrency" defaultValue={settings.defaultCurrency} className="field">
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-ink">{c.code} — {c.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <button className="btn-primary mt-5 w-full py-3">حفظ إعدادات المنصة</button>
        </form>

        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="text-sm font-bold text-slate-300">حساب المالك</h2>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">الاسم</span><span className="text-white">{admin.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">البريد</span><span className="text-white" dir="ltr">{admin.email}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">الصلاحية</span><span className="text-gold">مالك المنصة</span></div>
            </div>
          </div>

          <form action={changePasswordAction} className="card p-6">
            <h2 className="text-sm font-bold text-slate-300">تغيير كلمة المرور</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">كلمة المرور الحالية</label>
                <input name="currentPassword" type="password" className="field" required />
              </div>
              <div>
                <label className="label">كلمة المرور الجديدة</label>
                <input name="newPassword" type="password" minLength={8} className="field" required />
              </div>
              <div>
                <label className="label">تأكيد كلمة المرور</label>
                <input name="confirmPassword" type="password" minLength={8} className="field" required />
              </div>
            </div>
            <button className="btn-ghost mt-4 w-full py-2.5">تحديث كلمة المرور</button>
          </form>
        </div>
      </div>

      <div className="card mt-5 p-6">
        <h2 className="text-sm font-bold text-slate-300">حالة الربط</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-ink/40 p-4">
            <p className="text-sm font-bold text-white">بوابة الدفع (Tap)</p>
            <p className={`mt-1 text-xs ${tap ? "text-mint" : "text-gold"}`}>
              {tap ? "مربوطة — الدفع الحقيقي يعمل" : "غير مربوطة — الدفع تجريبي"}
            </p>
            <p className="mt-2 text-[11px] leading-5 text-slate-500">أضف المفتاح باسم TAP_SECRET_KEY في متغيرات البيئة.</p>
          </div>
          <div className="rounded-xl border border-line bg-ink/40 p-4">
            <p className="text-sm font-bold text-white">بريد التحميل (Resend)</p>
            <p className={`mt-1 text-xs ${mail ? "text-mint" : "text-gold"}`}>
              {mail ? "مربوط — الإيصال يُرسل بالبريد" : "غير مربوط — لا تُرسل رسائل"}
            </p>
            <p className="mt-2 text-[11px] leading-5 text-slate-500">أضف المفتاح باسم RESEND_API_KEY في متغيرات البيئة.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

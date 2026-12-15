import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { changePlanAction, saveSettingsAction } from "@/lib/actions";
import { CURRENCIES, SUBSCRIPTION_PLANS } from "@/lib/types";
import { date, usd } from "@/lib/format";

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const seller = await requireSeller();
  const { saved } = await searchParams;
  const { settings } = await readDB();
  const onSubscription = seller.billingPlan === "subscription";

  return (
    <div>
      <h1 className="text-2xl font-black text-white">إعدادات المتجر</h1>
      <p className="muted mt-1">بيانات المتجر، العملة، والفاتورة الضريبية.</p>

      {saved && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          {saved === "plan" ? "تم تحديث طريقة الدفع ✓" : "تم حفظ التغييرات ✓"}
        </div>
      )}

      <form action={changePlanAction} className="card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-300">طريقة الدفع لRiggilha</h2>
          <span className="text-[11px] font-bold text-mint">
            {onSubscription ? `اشتراك ${seller.subscriptionPeriod === "yearly" ? "سنوي" : seller.subscriptionPeriod === "halfYear" ? "نصف سنوي" : "شهري"} نشط` : `عمولة ${seller.commission}٪ على الأرباح`}
          </span>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-ink/40 p-4 has-[:checked]:border-mint has-[:checked]:bg-mint/10">
            <input type="radio" name="plan" value="commission" defaultChecked={!onSubscription} className="mt-1 accent-mint" />
            <span>
              <span className="block text-sm font-bold text-white">{settings.commission}٪ من الأرباح</span>
              <span className="block text-[11px] text-slate-400">بلا رسوم مقدمة. تُخصم من كل عملية بيع.</span>
            </span>
          </label>
          <div className="rounded-2xl border border-line bg-ink/40 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input type="radio" name="plan" value="subscription" defaultChecked={onSubscription} className="mt-1 accent-mint" />
              <span>
                <span className="block text-sm font-bold text-white">اشتراك — ٠٪ على الأرباح</span>
                <span className="block text-[11px] text-slate-400">
                  {seller.subscriptionUntil ? `ينتهي في ${date(seller.subscriptionUntil)}` : "اختر المدة ثم احفظ"}
                </span>
              </span>
            </label>
            <select name="period" defaultValue={seller.subscriptionPeriod ?? "monthly"} className="field mt-3">
              {SUBSCRIPTION_PLANS.map((p) => (
                <option key={p.id} value={p.id} className="bg-ink">
                  {p.label} — {usd(settings[p.priceKey])} ({p.note})
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          الاشتراك يُفعَّل الآن، ويُجدَّد بعد نهاية المدة. للدفع تواصل مع الإدارة عبر واتساب.
        </p>
        <button className="btn-primary mt-4 px-6 py-2.5 text-sm">تحديث طريقة الدفع</button>
      </form>

      <form action={saveSettingsAction} className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-300">هوية المتجر</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">اسم المتجر</label>
              <input name="name" defaultValue={seller.name} className="field" />
            </div>
            <div>
              <label className="label">رابط المتجر</label>
              <input value={`riggilha.example/store/${seller.handle}`} readOnly className="field text-left opacity-60" dir="ltr" />
            </div>
            <div>
              <label className="label">نبذة عن المتجر</label>
              <textarea name="bio" defaultValue={seller.bio} rows={4} className="field" />
            </div>
            <div>
              <label className="label">رقم واتساب للدعم</label>
              <input name="whatsapp" defaultValue={seller.whatsapp} className="field text-left" dir="ltr" placeholder="+9665xxxxxxxx" />
            </div>
            <div>
              <label className="label">عملة المتجر</label>
              <select name="currency" defaultValue={seller.currency} className="field">
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-ink">{c.code} — {c.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="text-sm font-bold text-slate-300">الفاتورة الضريبية</h2>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-ink/40 p-4">
              <input type="checkbox" name="vatEnabled" defaultChecked={seller.vatEnabled} className="mt-1 accent-mint" />
              <span>
                <span className="block text-sm font-bold text-white">إصدار فاتورة ضريبية</span>
                <span className="block text-[11px] text-slate-400">يضيف ضريبة قيمة مضافة ١٥٪ ورمز QR متوافق مع ZATCA.</span>
              </span>
            </label>
            <div className="mt-4">
              <label className="label">الرقم الضريبي</label>
              <input name="vatNumber" defaultValue={seller.vatNumber} className="field text-left" dir="ltr" placeholder="3xxxxxxxxxxxxx3" />
            </div>
            <p className="mt-3 rounded-xl border border-line bg-white/[0.03] p-3 text-[11px] leading-6 text-slate-400">
              الرمز يُحسب من: اسم البائع، الرقم الضريبي، وقت الإصدار، الإجمالي، ومبلغ الضريبة — بصيغة TLV مشفّرة Base64.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="text-sm font-bold text-slate-300">الحساب</h2>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">البريد</span><span className="text-white" dir="ltr">{seller.email}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">الحالة</span><span className={seller.status === "active" ? "text-mint" : "text-rose-300"}>{seller.status === "active" ? "نشط" : "موقوف"}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">طريقة الدفع</span><span className="text-white">{onSubscription ? "اشتراك" : `عمولة ${seller.commission}٪`}</span></div>
            </div>
          </div>

          <button className="btn-primary w-full py-3.5">حفظ الإعدادات</button>
        </div>
      </form>
    </div>
  );
}

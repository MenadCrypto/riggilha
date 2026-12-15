import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { Stat } from "@/components/ui";
import { date, methodLabel, money, num } from "@/lib/format";

export default async function Payouts() {
  const seller = await requireSeller();
  const db = await readDB();
  const paid = db.orders.filter((o) => o.sellerId === seller.id && o.status === "paid");
  const gross = paid.reduce((s, o) => s + o.amount, 0);
  const affiliateCut = paid.reduce((s, o) => s + (o.affiliateEarning ?? 0), 0);
  const fee = Math.round(gross * (seller.commission / 100)) + affiliateCut;
  const net = gross - fee;
  const withdrawn = Math.round(net * 0.6);
  const available = net - withdrawn;

  const byMethod = Object.entries(
    paid.reduce<Record<string, number>>((acc, o) => {
      acc[o.method] = (acc[o.method] ?? 0) + o.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <h1 className="text-2xl font-black text-white">الأرباح والسحب</h1>
      <p className="muted mt-1">عمولة المنصة {seller.commission}٪ على كل عملية بيع، بعد خصم عمولات المسوّقين.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="إجمالي المبيعات" value={money(gross, seller.currency)} />
        <Stat label={`عمولة Riggilha (${seller.commission}٪) + المسوّقون`} value={money(fee, seller.currency)} />
        <Stat label="متاح للسحب" value={money(available, seller.currency)} hint="تحويل خلال يومي عمل" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-black text-white">التسوية القادمة</h2>
          <div className="mt-4 rounded-2xl border border-mint/25 bg-mint/5 p-5">
            <p className="text-xs text-mint">المبلغ الجاهز</p>
            <p className="mt-1 text-3xl font-black text-white">{money(available, seller.currency)}</p>
            <p className="mt-2 text-[11px] text-slate-400">
              طريقة السحب: تحويل بنكي (IBAN ينتهي ٣٤٥٦) · السحب الأسبوعي كل يوم أحد
            </p>
            <button className="btn-primary mt-4 w-full" disabled>
              طلب سحب (تجريبي)
            </button>
            <p className="mt-2 text-center text-[10px] text-slate-500">
              السحب الفعلي يتطلب ربط حساب بنكي في الإعدادات ومفتاح بوابة الدفع.
            </p>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-400">
            <div className="flex justify-between"><span>سُحب سابقًا</span><span className="text-white">{money(withdrawn, seller.currency)}</span></div>
            <div className="flex justify-between"><span>عدد العمليات</span><span className="text-white">{num(paid.length)}</span></div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-black text-white">التوزيع حسب طريقة الدفع</h2>
          <div className="mt-4 space-y-3">
            {byMethod.length === 0 && <p className="muted">لا مدفوعات بعد.</p>}
            {byMethod.map(([method, amount]) => {
              const pct = Math.round((amount / (gross || 1)) * 100);
              return (
                <div key={method}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">{methodLabel[method]}</span>
                    <span className="font-bold text-white">{money(amount, seller.currency)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-mint to-emerald-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card mt-5 overflow-hidden">
        <h2 className="p-5 font-black text-white">سجل التسويات</h2>
        <table className="w-full text-sm">
          <thead className="border-y border-line bg-white/[0.02] text-[11px] text-slate-400">
            <tr>
              <th className="p-3 text-right font-bold">التاريخ</th>
              <th className="p-3 text-right font-bold">الوصف</th>
              <th className="p-3 text-right font-bold">المبلغ</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["تحويل بنكي — دفعة أولى", Math.round(withdrawn * 0.6)],
              ["تحويل بنكي — دفعة ثانية", Math.round(withdrawn * 0.4)],
              ["تسوية عمولة المنصة", -fee],
            ].map(([desc, amount], i) => (
              <tr key={i} className="border-b border-line/60 last:border-0">
                <td className="p-3 text-xs text-slate-400">{date(new Date(Date.now() - i * 9 * 864e5).toISOString())}</td>
                <td className="p-3 text-slate-200">{desc as string}</td>
                <td className={`p-3 font-bold ${(amount as number) < 0 ? "text-rose-300" : "text-mint"}`}>
                  {money(amount as number, seller.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

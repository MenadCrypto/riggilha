import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { createDiscountAction, deleteDiscountAction, toggleDiscountAction } from "@/lib/actions";
import { Badge, Empty } from "@/components/ui";
import { date, num } from "@/lib/format";

export default async function Discounts() {
  const seller = await requireSeller();
  const discounts = (await readDB()).discounts.filter((d) => d.sellerId === seller.id);

  return (
    <div>
      <h1 className="text-2xl font-black text-white">أكواد الخصم</h1>
      <p className="muted mt-1">أنشئ أكوادًا لحملاتك في إنستقرام وواتساب.</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <form action={createDiscountAction} className="card h-fit p-6">
          <h2 className="text-sm font-bold text-slate-300">كود جديد</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">الكود</label>
              <input name="code" className="field text-left uppercase" dir="ltr" placeholder="RAMADAN25" required />
            </div>
            <div>
              <label className="label">نسبة الخصم ٪</label>
              <input name="percent" type="number" min={1} max={90} defaultValue={15} className="field" />
            </div>
            <div>
              <label className="label">أقصى عدد استخدامات</label>
              <input name="maxUses" type="number" min={1} defaultValue={100} className="field" />
            </div>
            <button className="btn-primary w-full">إنشاء الكود</button>
          </div>
        </form>

        <div>
          {discounts.length === 0 ? (
            <Empty title="لا أكواد بعد" note="أنشئ كودًا وشاركه في حملك القادمة." />
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-white/[0.02] text-[11px] text-slate-400">
                  <tr>
                    <th className="p-3 text-right font-bold">الكود</th>
                    <th className="p-3 text-right font-bold">الخصم</th>
                    <th className="p-3 text-right font-bold">الاستخدام</th>
                    <th className="p-3 text-right font-bold">الحالة</th>
                    <th className="p-3 text-right font-bold">الإنشاء</th>
                    <th className="p-3 text-right font-bold">إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {discounts.map((d) => (
                    <tr key={d.id} className="border-b border-line/60 last:border-0">
                      <td className="p-3 font-mono font-bold text-white" dir="ltr">{d.code}</td>
                      <td className="p-3 text-gold">{d.percent}٪</td>
                      <td className="p-3 text-xs text-slate-300">{num(d.uses)} / {num(d.maxUses)}</td>
                      <td className="p-3">
                        <Badge tone={d.active ? "mint" : "slate"}>{d.active ? "نشط" : "متوقف"}</Badge>
                      </td>
                      <td className="p-3 text-xs text-slate-400">{date(d.createdAt)}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <form action={toggleDiscountAction}>
                            <input type="hidden" name="id" value={d.id} />
                            <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-mint/50">
                              {d.active ? "إيقاف" : "تنشيط"}
                            </button>
                          </form>
                          <form action={deleteDiscountAction}>
                            <input type="hidden" name="id" value={d.id} />
                            <button className="rounded-lg border border-line px-2 py-1 text-[11px] text-rose-300 hover:border-rose-500/50">حذف</button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

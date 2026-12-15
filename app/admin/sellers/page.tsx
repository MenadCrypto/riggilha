import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { setSellerCommissionAction, setSellerStatusAction } from "@/lib/actions";
import { Badge, Empty } from "@/components/ui";
import { date, money, num } from "@/lib/format";

export default async function AdminSellers({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; q?: string }>;
}) {
  await requireAdmin();
  const { saved, q } = await searchParams;
  const db = await readDB();
  const paid = db.orders.filter((o) => o.status === "paid");
  const term = (q ?? "").trim().toLowerCase();

  const sellers = db.sellers
    .filter((s) => s.role !== "admin")
    .filter((s) =>
      term
        ? s.name.toLowerCase().includes(term) ||
          s.email.toLowerCase().includes(term) ||
          s.handle.toLowerCase().includes(term)
        : true,
    );

  return (
    <div>
      <h1 className="text-2xl font-black text-white">المتاجر</h1>
      <p className="muted mt-1">إدارة كل بائع على المنصة: الحالة، العمولة، والأداء.</p>

      {saved && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          تم حفظ التغييرات ✓
        </div>
      )}

      <form className="mt-5 flex gap-2" action="/admin/sellers">
        <input name="q" defaultValue={q} className="field max-w-sm" placeholder="ابحث باسم المتجر أو البريد" />
        <button className="btn-ghost px-5">بحث</button>
      </form>

      {sellers.length === 0 ? (
        <div className="mt-6">
          <Empty title="لا متاجر مطابقة" note="جرّب كلمة بحث أخرى أو امسح البحث." />
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {sellers.map((s) => {
            const products = db.products.filter((p) => p.sellerId === s.id);
            const orders = paid.filter((o) => o.sellerId === s.id);
            const revenue = orders.reduce((sum, o) => sum + o.amount, 0);
            const commission = s.billingPlan === "subscription" ? 0 : Math.round(revenue * (s.commission / 100));
            return (
              <div key={s.id} className="card p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <span
                    className="grid h-12 w-12 place-items-center rounded-2xl text-lg font-black text-ink"
                    style={{ background: s.color }}
                  >
                    {s.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/store/${s.handle}`} className="font-black text-white hover:text-mint">
                        {s.name}
                      </Link>
                      <Badge tone={s.status === "active" ? "mint" : "rose"}>
                        {s.status === "active" ? "نشط" : "موقوف"}
                      </Badge>
                      <Badge tone="slate">@{s.handle}</Badge>
                      <Badge tone={s.billingPlan === "subscription" ? "gold" : "mint"}>
                        {s.billingPlan === "subscription"
                          ? `اشتراك${s.subscriptionUntil ? ` · ينتهي ${date(s.subscriptionUntil)}` : ""}`
                          : `عمولة ${s.commission}٪`}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400" dir="ltr">{s.email}</p>
                    <p className="text-[11px] text-slate-400">انضم في {date(s.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={setSellerStatusAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <button
                        className={`rounded-xl border px-3 py-1.5 text-[11px] font-bold ${
                          s.status === "active"
                            ? "border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                            : "border-mint/40 text-mint hover:bg-mint/10"
                        }`}
                      >
                        {s.status === "active" ? "إيقاف المتجر" : "تفعيل المتجر"}
                      </button>
                    </form>
                    <Link
                      href={orders[0] ? `/invoice/${orders[0].id}` : `/store/${s.handle}`}
                      className="rounded-xl border border-line px-3 py-1.5 text-[11px] text-slate-300 hover:border-mint/50 hover:text-mint"
                    >
                      {orders[0] ? "آخر فاتورة" : "زيارة المتجر"}
                    </Link>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 text-center text-xs sm:grid-cols-4">
                  {[
                    ["المنتجات", num(products.length)],
                    ["عمليات البيع", num(orders.length)],
                    ["إجمالي المبيعات", money(revenue, s.currency)],
                    ["عمولة المنصة", money(commission, s.currency)],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl border border-line bg-ink/40 px-3 py-2.5">
                      <p className="text-[10px] text-slate-500">{k}</p>
                      <p className="mt-1 font-bold text-white">{v}</p>
                    </div>
                  ))}
                </div>

                <form action={setSellerCommissionAction} className="mt-3 flex flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={s.id} />
                  <div>
                    <label className="label">عمولة الأرباح (٪)</label>
                    <input
                      name="commission"
                      type="number"
                      min={0}
                      max={50}
                      step={1}
                      defaultValue={s.commission}
                      className="field w-28"
                    />
                  </div>
                  <button className="btn-ghost px-4 py-2 text-xs">حفظ العمولة</button>
                  <p className="text-[11px] text-slate-500">تُحسب على قيمة الطلب قبل الضريبة. المتجر على الاشتراك لا يدفع عمولة.</p>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

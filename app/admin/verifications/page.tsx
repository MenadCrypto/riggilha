import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readDB } from "@/lib/db";
import { reviewVerificationAction } from "@/lib/actions";
import { Badge } from "@/components/ui";
import { date, dateTime } from "@/lib/format";
import { VERIFICATION_DOCS } from "@/lib/types";

const statusLabel: Record<string, string> = {
  none: "لا وثائق",
  pending: "بانتظار المراجعة",
  approved: "موثّق",
  rejected: "مرفوض",
};

export default async function AdminVerifications({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { saved } = await searchParams;
  const db = await readDB();
  const sellers = db.sellers.filter((s) => s.role !== "admin");
  const pending = sellers.filter((s) => s.verification.status === "pending");
  const reviewed = sellers.filter((s) => s.verification.status === "approved" || s.verification.status === "rejected");
  const others = sellers.filter((s) => s.verification.status === "none");

  return (
    <div>
      <h1 className="text-2xl font-black text-white">التحقق من الهوية</h1>
      <p className="muted mt-1">
        راجع الوثيقة وصورة الوجه، وقارن الاسم والرقم. وافق أو ارفض مع سبب واضح.
      </p>

      {saved && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          تم حفظ قرار التحقق ✓
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">بانتظار المراجعة</p>
          <p className="mt-2 text-2xl font-black text-gold">{pending.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">موثّق</p>
          <p className="mt-2 text-2xl font-black text-mint">{sellers.filter((s) => s.verification.status === "approved").length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold text-slate-400">بلا وثائق</p>
          <p className="mt-2 text-2xl font-black text-white">{others.length}</p>
        </div>
      </div>

      {pending.length === 0 && (
        <div className="card mt-6 p-8 text-center">
          <p className="text-3xl">🪪</p>
          <p className="mt-2 font-bold text-white">لا طلبات بانتظارك</p>
          <p className="muted mt-1 text-sm">يظهر الطلب هنا مباشرة بعد إرسال البائع لوثائقه.</p>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {[...pending, ...reviewed].map((s) => {
          const v = s.verification;
          const doc = VERIFICATION_DOCS.find((d) => d.id === v.docType);
          return (
            <div key={s.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/store/${s.handle}`} className="font-black text-white hover:text-mint">{s.name}</Link>
                    <Badge tone={v.status === "approved" ? "mint" : v.status === "pending" ? "gold" : "rose"}>
                      {statusLabel[v.status]}
                    </Badge>
                    <Badge tone={s.emailVerified ? "mint" : "slate"}>{s.emailVerified ? "البريد مفعّل" : "البريد غير مفعّل"}</Badge>
                    <Badge tone={s.phoneVerified ? "mint" : "slate"}>{s.phoneVerified ? `الهاتف ${s.phone}` : "الهاتف غير مفعّل"}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400" dir="ltr">{s.email}</p>
                  <p className="mt-1 text-xs text-slate-300">
                    {doc?.label ?? "وثيقة"} · رقم {v.docNumber || "—"} · {v.country}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    أُرسلت {v.submittedAt ? dateTime(v.submittedAt) : "—"}
                    {v.reviewedAt ? ` · روجعت ${date(v.reviewedAt)}` : ""}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  ["الوجه الأمامي", v.docFront],
                  ["الوجه الخلفي", v.docBack],
                  ["صورة الوجه", v.selfie],
                ].map(([label, src]) => (
                  <div key={label} className="rounded-2xl border border-line bg-ink/40 p-2">
                    <p className="mb-2 px-1 text-[11px] font-bold text-slate-400">{label}</p>
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt={label as string} className="h-40 w-full rounded-xl object-cover" />
                    ) : (
                      <div className="grid h-40 place-items-center rounded-xl border border-dashed border-line text-[11px] text-slate-500">
                        لا صورة
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {v.status === "pending" || v.status === "rejected" ? (
                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <form action={reviewVerificationAction} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="decision" value="approve" />
                    <button className="btn-primary px-5 py-2.5 text-sm">موافقة</button>
                  </form>
                  <form action={reviewVerificationAction} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <div>
                      <label className="label">سبب الرفض</label>
                      <input name="note" className="field w-72" placeholder="مثال: صورة الوثيقة غير واضحة" />
                    </div>
                    <button className="btn-ghost px-5 py-2.5 text-sm">رفض</button>
                  </form>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {v.note && <p className="text-[11px] text-slate-400">ملاحظة: {v.note}</p>}
                  <form action={reviewVerificationAction} className="flex items-end gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <input name="note" className="field w-56 py-1.5 text-xs" placeholder="سبب سحب التوثيق" />
                    <button className="rounded-xl border border-rose-500/40 px-3 py-1.5 text-[11px] text-rose-300 hover:bg-rose-500/10">
                      سحب التوثيق
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {others.length > 0 && (
        <div className="card mt-6 p-5">
          <h2 className="font-black text-white">متاجر لم ترسل وثائق بعد</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((s) => (
              <span key={s.id} className="rounded-xl border border-line bg-ink/40 px-3 py-1.5 text-[11px] text-slate-300">
                {s.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

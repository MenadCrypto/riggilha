import { requireSeller } from "@/lib/auth";
import {
  sendEmailCodeAction,
  sendPhoneCodeAction,
  submitVerificationAction,
  verifyEmailAction,
  verifyPhoneAction,
} from "@/lib/actions";
import { ARAB_COUNTRIES, VERIFICATION_DOCS } from "@/lib/types";
import { emailEnabled } from "@/lib/email";
import { phoneConfigured } from "@/lib/verify";
import { dateTime } from "@/lib/format";
import { Badge } from "@/components/ui";
import FaceCapture from "@/components/face-capture";

const statusLabel: Record<string, string> = {
  none: "لم تُرسل الوثائق",
  pending: "بانتظار مراجعة الإدارة",
  approved: "موثّقة",
  rejected: "مرفوضة",
};

const errors: Record<string, string> = {
  email: "الرمز غير صحيح أو انتهت مدته. اطلب رمزًا جديدًا.",
  phone: "الرمز غير صحيح أو انتهت مدته. اطلب رمزًا جديدًا.",
  doc: "أدخل رقم الوثيقة.",
  files: "أضف صورة الوثيقة وصورة وجهك.",
  size: "إحدى الصور كبيرة أو بصيغة غير مدعومة. الحد ٤ ميغابايت.",
};

export default async function Verify({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; done?: string; error?: string; code?: string }>;
}) {
  const seller = await requireSeller();
  const { sent, done, error, code } = await searchParams;
  const v = seller.verification;
  const mail = emailEnabled();
  const sms = phoneConfigured();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black text-white">التحقق من الحساب</h1>
      <p className="muted mt-1">
        فعّل بريدك وهاتفك، ثم أرسل وثيقتك وصورة وجهك. بعد الموافقة يظهر شعار «بائع موثّق» في متجرك.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Badge tone={seller.emailVerified ? "mint" : "slate"}>{seller.emailVerified ? "البريد مفعّل ✓" : "البريد غير مفعّل"}</Badge>
        <Badge tone={seller.phoneVerified ? "mint" : "slate"}>{seller.phoneVerified ? "الهاتف مفعّل ✓" : "الهاتف غير مفعّل"}</Badge>
        <Badge tone={v.status === "approved" ? "mint" : v.status === "pending" ? "gold" : v.status === "rejected" ? "rose" : "slate"}>
          الوثائق: {statusLabel[v.status]}
        </Badge>
      </div>

      {done && (
        <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-mint">
          {done === "email" ? "تم تفعيل البريد ✓" : done === "phone" ? "تم تفعيل الهاتف ✓" : "أُرسلت الوثائق. تراجعها الإدارة قريبًا."}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
          {errors[error] ?? "تعذّر إتمام الخطوة."}
        </div>
      )}
      {code && (
        <div className="mt-4 rounded-2xl border border-gold/40 bg-gold/10 p-3 text-sm text-gold">
          خدمة الإرسال غير مربوطة، لذلك الرمز التجريبي هو: <strong className="font-mono text-base">{code}</strong>
        </div>
      )}

      {/* email */}
      <section className="card mt-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black text-white">١. تفعيل البريد الإلكتروني</h2>
          <Badge tone={seller.emailVerified ? "mint" : "slate"}>{seller.email}</Badge>
        </div>
        {seller.emailVerified ? (
          <p className="mt-3 text-sm text-mint">بريدك مفعّل. ✓</p>
        ) : (
          <>
            <p className="muted mt-2 text-sm">
              {mail ? "أرسلنا رمزًا من ٦ أرقام إلى بريدك." : "خدمة البريد غير مربوطة، لذلك سيظهر الرمز في هذه الصفحة."}
            </p>
            <form action={sendEmailCodeAction} className="mt-4">
              <button className="btn-ghost px-5 py-2 text-sm">أرسل رمزًا</button>
            </form>
            <form action={verifyEmailAction} className="mt-3 flex flex-wrap items-end gap-3">
              <div>
                <label className="label">الرمز</label>
                <input name="code" inputMode="numeric" maxLength={6} className="field w-40 text-center font-mono text-lg" placeholder="000000" required />
              </div>
              <button className="btn-primary px-5 py-2.5 text-sm">تفعيل البريد</button>
            </form>
          </>
        )}
      </section>

      {/* phone */}
      <section className="card mt-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black text-white">٢. تفعيل الهاتف</h2>
          <Badge tone={seller.phoneVerified ? "mint" : "slate"}>
            {seller.phone || "لم تُضف رقمًا"}
          </Badge>
        </div>
        {seller.phoneVerified ? (
          <p className="mt-3 text-sm text-mint">هاتفك مفعّل. ✓</p>
        ) : (
          <>
            <p className="muted mt-2 text-sm">
              {sms ? "نرسل رمزًا برسالة قصيرة إلى هذا الرقم." : "خدمة الرسائل القصيرة غير مربوطة، لذلك سيظهر الرمز في هذه الصفحة."}
            </p>
            <form action={sendPhoneCodeAction} className="mt-4 flex flex-wrap items-end gap-3">
              <div>
                <label className="label">رقم الهاتف مع رمز الدولة</label>
                <input name="phone" defaultValue={seller.phone} className="field w-56 text-left" dir="ltr" placeholder="+2136xxxxxxxx" required />
              </div>
              <button className="btn-ghost px-5 py-2.5 text-sm">أرسل رمزًا</button>
            </form>
            <form action={verifyPhoneAction} className="mt-3 flex flex-wrap items-end gap-3">
              <div>
                <label className="label">الرمز</label>
                <input name="code" inputMode="numeric" maxLength={6} className="field w-40 text-center font-mono text-lg" placeholder="000000" required />
              </div>
              <button className="btn-primary px-5 py-2.5 text-sm">تفعيل الهاتف</button>
            </form>
          </>
        )}
      </section>

      {/* documents */}
      <section className="card mt-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black text-white">٣. الوثيقة البيومترية وصورة الوجه</h2>
          <Badge tone={v.status === "approved" ? "mint" : v.status === "pending" ? "gold" : v.status === "rejected" ? "rose" : "slate"}>
            {statusLabel[v.status]}
          </Badge>
        </div>

        {v.status === "pending" && (
          <p className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm text-gold">
            وصلت وثائقك{v.submittedAt ? ` في ${dateTime(v.submittedAt)}` : ""}. يراجعها المالك ويرد عليك هنا.
          </p>
        )}
        {v.status === "approved" && (
          <p className="mt-3 rounded-xl border border-mint/30 bg-mint/10 p-3 text-sm text-mint">
            حسابك موثّق. لا تحتاج إرسال الوثائق مرة أخرى.
          </p>
        )}
        {v.status === "rejected" && (
          <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
            رُفضت الوثائق. {v.note || "أعد الإرسال بصور أوضح."}
          </p>
        )}

        {v.status !== "approved" && (
          <form action={submitVerificationAction} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">نوع الوثيقة</label>
                <select name="docType" defaultValue={v.docType} className="field">
                  {VERIFICATION_DOCS.map((doc) => (
                    <option key={doc.id} value={doc.id} className="bg-ink">
                      {doc.label} — {doc.note}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">بلد الإصدار</label>
                <select name="country" defaultValue={v.country} className="field">
                  {ARAB_COUNTRIES.map((c) => (
                    <option key={c} className="bg-ink">{c}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">رقم الوثيقة</label>
                <input name="docNumber" defaultValue={v.docNumber} className="field text-left" dir="ltr" placeholder="رقم البطاقة أو الجواز" required />
              </div>
              <div>
                <label className="label">صورة الوجه الأمامي للوثيقة</label>
                <input type="file" name="docFront" accept="image/jpeg,image/png,image/webp" className="field" required />
              </div>
              <div>
                <label className="label">صورة الوجه الخلفي (إن وُجد)</label>
                <input type="file" name="docBack" accept="image/jpeg,image/png,image/webp" className="field" />
              </div>
            </div>

            <div>
              <label className="label">صورة وجهك (تحقق بالوجه)</label>
              <FaceCapture />
            </div>

            <p className="rounded-xl border border-line bg-white/[0.03] p-3 text-[11px] leading-6 text-slate-400">
              تُحفظ الصور في خادم Riggilha ولا يراها إلا المالك. تصلح مرة واحدة للتحقق، ويمكنك طلب حذفها عبر واتساب.
            </p>
            <button className="btn-primary px-6 py-3 text-sm">إرسال الوثائق للتحقق</button>
          </form>
        )}
      </section>
    </div>
  );
}

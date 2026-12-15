import { CURRENCIES, CATEGORIES, type Product } from "@/lib/types";

const EMOJIS = ["📦", "🎨", "📚", "🎓", "✒️", "📊", "🌙", "🔊", "🧾", "📷", "🧭", "💡", "🎧", "🖌️"];

export default function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (fd: FormData) => void;
  product?: Product;
  submitLabel: string;
}) {
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="space-y-5">
        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-300">معلومات أساسية</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label">اسم المنتج</label>
              <input name="title" defaultValue={product?.title} className="field" placeholder="مثال: حزمة هوية بصرية كاملة" required />
            </div>
            <div>
              <label className="label">وصف قصير (يظهر في البطاقات)</label>
              <input name="summary" defaultValue={product?.summary} className="field" placeholder="جملة واحدة توضح قيمة المنتج" />
            </div>
            <div>
              <label className="label">الوصف الكامل</label>
              <textarea name="description" defaultValue={product?.description} rows={5} className="field" placeholder="ماذا يتضمن المنتج؟ لمن؟" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-300">الملف والتسليم</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">رابط الملف (Drive / S3 / أي رابط)</label>
              <input name="fileUrl" defaultValue={product?.fileUrl} className="field text-left" dir="ltr" placeholder="https://cdn.example.com/file.zip" />
            </div>
            <div>
              <label className="label">اسم الملف</label>
              <input name="fileName" defaultValue={product?.fileName} className="field text-left" dir="ltr" placeholder="file.zip" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">وسوم (مفصولة بفواصل)</label>
              <input name="tags" defaultValue={product?.tags.join(", ")} className="field" placeholder="تحميل فوري, دعم عربي" />
            </div>
          </div>
          <p className="mt-3 rounded-xl border border-line bg-white/[0.03] p-3 text-[11px] leading-6 text-slate-400">
            Riggilha ينشئ لكل مشترٍ مفتاح ترخيص تلقائيًا، ويرسل الرابط عبر البريد وواتساب بعد تأكيد الدفع.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="card p-6">
          <h2 className="text-sm font-bold text-slate-300">السعر</h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label className="label">السعر</label>
              <input name="price" type="number" min={0} step={1} defaultValue={product?.price ?? 99} className="field" required />
            </div>
            <div>
              <label className="label">السعر قبل الخصم (اختياري)</label>
              <input name="compareAt" type="number" min={0} step={1} defaultValue={product?.compareAt ?? ""} className="field" />
            </div>
            <div>
              <label className="label">العملة</label>
              <select name="currency" defaultValue={product?.currency ?? "SAR"} className="field">
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-ink">{c.code} — {c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">التصنيف</label>
              <select name="category" defaultValue={product?.category ?? CATEGORIES[0]} className="field">
                {CATEGORIES.map((c) => (
                  <option key={c} className="bg-ink">{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">أيقونة المنتج</label>
              <div className="flex flex-wrap gap-2">
                {EMOJIS.map((e, i) => (
                  <label key={`${e}-${i}`} className="cursor-pointer rounded-xl border border-line bg-ink/60 p-2 text-lg has-[:checked]:border-mint has-[:checked]:bg-mint/10">
                    <input type="radio" name="emoji" value={e} defaultChecked={(product?.emoji ?? "📦") === e} className="hidden" />
                    {e}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="label">الحالة</label>
              <select name="status" defaultValue={product?.status ?? "published"} className="field">
                <option value="published" className="bg-ink">منشور</option>
                <option value="draft" className="bg-ink">مسودة</option>
              </select>
            </div>
          </div>
        </div>
        <button className="btn-primary w-full py-3.5">{submitLabel}</button>
      </div>
    </form>
  );
}

import Link from "next/link";
import { Logo } from "@/components/ui";
import { signupAction } from "@/lib/actions";

export default async function Signup({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <Logo />
        <h1 className="mt-10 text-4xl font-black leading-tight text-white">
          متجرك الأول
          <span className="block bg-gradient-to-l from-mint to-gold bg-clip-text text-transparent">جاهز في دقيقتين</span>
        </h1>
        <ul className="mt-6 space-y-3 text-sm text-slate-300">
          {[
            "بلا رسوم إعداد ولا اشتراك إجباري",
            "تسليم فوري برابط ومفتاح ترخيص",
            "طرق دفع محلية: مدى، فوري، زين كاش، STC Pay",
            "فاتورة ضريبية متوافقة مع ZATCA",
          ].map((x) => (
            <li key={x} className="flex items-center gap-2"><span className="text-mint">✓</span>{x}</li>
          ))}
        </ul>
      </div>

      <div className="card p-8">
        <h2 className="text-2xl font-black text-white">ابدأ البيع على Riggilha</h2>
        <p className="muted mt-1">بلا بطاقة ائتمانية.</p>
        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error === "email" ? "هذا البريد مستخدم بالفعل. جرّب تسجيل الدخول." : "أكمل الحقول. كلمة المرور ٦ أحرف على الأقل."}
          </div>
        )}
        <form action={signupAction} className="mt-6 space-y-4">
          <div>
            <label className="label">اسم المتجر أو الاستوديو</label>
            <input name="name" className="field" placeholder="مثال: استوديو نون" required />
          </div>
          <div>
            <label className="label">رابط المتجر (اختياري)</label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">riggilha.example/store/</span>
              <input name="handle" className="field" placeholder="noonstudio" />
            </div>
          </div>
          <div>
            <label className="label">البريد الإلكتروني</label>
            <input name="email" type="email" className="field" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="label">كلمة المرور</label>
            <input name="password" type="password" className="field" placeholder="٦ أحرف على الأقل" required minLength={6} />
          </div>
          <button className="btn-primary w-full py-3.5">إنشاء المتجر</button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-400">
          لديك حساب؟ <Link href="/login" className="font-bold text-mint hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}

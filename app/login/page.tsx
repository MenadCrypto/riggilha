import Link from "next/link";
import { Logo } from "@/components/ui";
import { loginAction } from "@/lib/actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <Logo />
        <h1 className="mt-10 text-4xl font-black leading-tight text-white">
          عُد إلى متجرك
          <span className="block bg-gradient-to-l from-mint to-gold bg-clip-text text-transparent">وتابع البيع</span>
        </h1>
        <p className="muted mt-4 max-w-md">
          لوحتك تنتظرك: الطلبات الجديدة، الأكواد، الأرباح، وفواتير الضريبة — كلها في مكان واحد.
        </p>
        <div className="card mt-8 max-w-sm p-4">
          <p className="text-xs font-bold text-mint">حساب تجريبي جاهز</p>
          <p className="mt-2 font-mono text-xs text-slate-300">demo@riggilha.example</p>
          <p className="font-mono text-xs text-slate-300">demo1234</p>
        </div>
      </div>

      <div className="card p-8">
        <h2 className="text-2xl font-black text-white">تسجيل الدخول</h2>
        <p className="muted mt-1">للبائعين وأصحاب المتاجر.</p>
        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error === "suspended"
              ? "متجرك موقوف. تواصل مع إدارة Riggilha لمراجعة الحساب."
              : "البريد أو كلمة المرور غير صحيحة."}
          </div>
        )}
        <form action={loginAction} className="mt-6 space-y-4">
          <div>
            <label className="label">البريد الإلكتروني</label>
            <input name="email" type="email" className="field" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="label">كلمة المرور</label>
            <input name="password" type="password" className="field" placeholder="••••••••" required />
          </div>
          <button className="btn-primary w-full py-3.5">دخول</button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-400">
          لا تملك حسابًا؟ <Link href="/signup" className="font-bold text-mint hover:underline">أنشئ متجرك مجانًا</Link>
        </p>
        <p className="mt-2 text-center text-xs text-slate-500">
          <Link href="/" className="hover:text-mint">← العودة للمنصة</Link>
        </p>
      </div>
    </div>
  );
}

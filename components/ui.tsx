import Link from "next/link";

export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span
        className={`grid place-items-center rounded-2xl bg-gradient-to-br from-mint to-emerald-700 font-black text-ink ${
          size === "sm" ? "h-9 w-9 text-base" : "h-11 w-11 text-xl"
        }`}
      >
        ز
      </span>
      <span className={`font-black tracking-tight text-white ${size === "sm" ? "text-lg" : "text-2xl"}`}>
        Riggilha
      </span>
    </Link>
  );
}

export function Badge({ children, tone = "mint" }: { children: React.ReactNode; tone?: "mint" | "gold" | "slate" | "rose" }) {
  const tones = {
    mint: "bg-mint/15 text-mint border-mint/25",
    gold: "bg-gold/15 text-gold border-gold/25",
    slate: "bg-white/5 text-slate-300 border-line",
    rose: "bg-rose-500/15 text-rose-300 border-rose-500/25",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-bold text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-black text-white">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-mint">{hint}</p>}
    </div>
  );
}

export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex h-40 items-stretch gap-2">
      {data.map((d) => (
        <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
          <div className="relative flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-lg bg-gradient-to-t from-mint/30 to-mint transition group-hover:from-gold/40 group-hover:to-gold"
              style={{ height: `${Math.max(6, (d.value / max) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Empty({ title, note, action }: { title: string; note: string; action?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 p-12 text-center">
      <span className="text-4xl">📭</span>
      <h3 className="text-lg font-black text-white">{title}</h3>
      <p className="muted max-w-sm">{note}</p>
      {action}
    </div>
  );
}

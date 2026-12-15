import Link from "next/link";
import SiteHeader from "@/components/site-header";
import ProductCard from "@/components/product-card";
import { Badge, Logo } from "@/components/ui";
import { readDB } from "@/lib/db";
import { money, usd } from "@/lib/format";

export default async function Home() {
  const db = await readDB();
  const featured = db.products.filter((p) => p.status === "published").slice(0, 4);
  const topSellers = db.sellers.slice(0, 3);

  return (
    <div>
      <SiteHeader />

      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="grid-pattern absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <Badge tone="mint">🇩🇿 منصة جزائرية • تخدم الوطن العربي والمغرب الكبير</Badge>
            <h1 className="mt-5 space-y-1 text-4xl font-black leading-[1.2] text-white sm:text-5xl lg:text-6xl">
              <span className="block">بِع منتجاتك الرقمية</span>
              <span className="block bg-gradient-to-l from-mint to-gold bg-clip-text text-transparent">في الوطن العربي</span>
              <span className="block">بلا تعقيد</span>
            </h1>
            <p className="muted mt-5 max-w-xl text-base">
              منصة جزائرية للوطن العربي والمغرب الكبير. متجر جاهز بالعربية، تسعير بالدينار الجزائري وعشر عملات عربية،
              دفع بالذهبية وCIB وبريدي موب ومدى وفوري، تسليم فوري برابط تحميل ومفتاح ترخيص، وفاتورة ضريبية برمز QR.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary px-7 py-3.5 text-base">أنشئ متجرك مجانًا</Link>
              <Link href="/explore" className="btn-ghost px-7 py-3.5 text-base">تصفّح المنتجات</Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-400">
              <span>✓ ابدأ بعمولة ٥٪ أو باشتراك</span>
              <span>✓ كل المنتجات الرقمية مقبولة</span>
              <span>✓ سحب الأرباح أسبوعيًا</span>
            </div>
          </div>

          {/* mock preview */}
          <div className="relative">
            <div className="card overflow-hidden border-mint/20 p-1 shadow-glow">
              <div className="rounded-[22px] bg-ink/80 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-mint/70" />
                  </div>
                  <span className="rounded-lg bg-white/5 px-3 py-1 text-[10px] text-slate-400">riggilha.example/store/noonstudio</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ["المبيعات", "٤٨٬٢٩٠ ر.س", "+١٨٪"],
                    ["الطلبات", "١٬٢٨٤", "+٦٤"],
                    ["الزوار", "٣٢٬٩٠١", "+١٢٪"],
                  ].map(([l, v, h]) => (
                    <div key={l} className="rounded-2xl border border-line bg-white/[0.03] p-3">
                      <p className="text-[10px] text-slate-500">{l}</p>
                      <p className="mt-1 text-sm font-black text-white">{v}</p>
                      <p className="text-[10px] text-mint">{h}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-2xl border border-line bg-white/[0.03] p-4">
                  <div className="mb-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>الإيرادات آخر ٧ أيام</span>
                    <span className="text-mint">أفضل أسبوع هذا الشهر</span>
                  </div>
                  <div className="flex h-24 items-end gap-2">
                    {[38, 55, 42, 70, 60, 92, 78].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-mint/25 to-mint" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-mint/25 bg-mint/10 p-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint/20 text-mint">💰</span>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold text-white">طلب جديد — ٢٤٩ ر.س</p>
                    <p className="text-[10px] text-slate-400">مدى • تسليم تلقائي عبر واتساب</p>
                  </div>
                  <span className="text-[10px] font-bold text-mint">الآن</span>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -start-4 hidden rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 backdrop-blur sm:block">
              <p className="text-[10px] text-gold">فاتورة ضريبية ZATCA</p>
              <p className="text-xs font-black text-white">جاهزة برمز QR ✓</p>
            </div>
          </div>
        </div>
      </section>

      {/* stats */}
      <section className="border-y border-line/60 bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 sm:grid-cols-4">
          {[
            ["١٢٬٤٠٠+", "بائع عربي"],
            ["٣٫٢ مليون", "تحميل رقمي"],
            ["١٠ عملات", "تسعير محلي"],
            ["٢٢ دولة", "عربية ومغاربية"],
          ].map(([v, l]) => (
            <div key={l} className="text-center">
              <p className="text-2xl font-black text-white">{v}</p>
              <p className="mt-1 text-xs text-slate-400">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="gold">ما يميّز Riggilha</Badge>
          <h2 className="h-section mt-4">منصة عربية تشبهك… لا تشبه غيرك</h2>
          <p className="muted mt-3">
            بنينا كل شيء من جديد للسوق العربي: من الطباعة العربية إلى التحصيل المحلي، بدل ترجمة أدوات أجنبية.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            ["🕌", "عربي واتجاه صحيح بالكامل", "واجهة RTL حقيقية، خطوط عربية واضحة، وأرقام بصيغة عربية لاتينية مقروءة."],
            ["⚡", "تسليم فوري برابط وواتساب", "بعد الدفع يُنشأ مفتاح ترخيص ويُرسل رابط التحميل عبر البريد وواتساب في ثوانٍ."],
            ["🏦", "طرق دفع محلية حقيقية", "مدى، فوري، زين كاش، STC Pay، أبل باي، وتحويل بنكي مع رفع الإيصال."],
            ["🧾", "فاتورة ضريبية متوافقة", "فاتورة بسيطة برمز QR وفق المرحلة الأولى من متطلبات هيئة الزكاة والضريبة."],
            ["💸", "تقسيط بتابي وتمارا", "اسمح للعميل بالدفع على ٤ دفعات وارفع قيمة السلة بلا مخاطرة."],
            ["🌍", "تسعير بعشر عملات", "دينار جزائري، ريال، درهم، جنيه، دينار كويتي وتونسي… بعملة جمهورك لا بعملتك."],
            ["🤝", "تسويق بالعمولة", "مسوّقون يأخذون نسبة من كل بيع، وبرنامج عمولة خاص لكل متجر بنسبته."],
          ].map(([icon, title, body]) => (
            <div key={title} className="card p-6 transition hover:border-mint/40">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint/10 text-2xl">{icon}</span>
              <h3 className="mt-4 text-lg font-black text-white">{title}</h3>
              <p className="muted mt-2 text-sm">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* payments */}
      <section id="payments" className="mx-auto max-w-7xl px-5 pb-20">
        <div className="card grid gap-8 p-8 lg:grid-cols-2 lg:p-12">
          <div>
            <Badge tone="mint">مدفوعات محلية</Badge>
            <h2 className="h-section mt-4">اقبض كما يقبض العربي</h2>
            <p className="muted mt-3">
              الإسلام والدفع الدولي مشكلة قديمة. Riggilha يفهم البطاقة المحلية، والمحفظة، وكود الدفع النقدي، والتحويل
              البنكي، والتقسيط.
            </p>
            <div className="mt-6 space-y-3">
              {[
                ["الذهبية · CIB · بريدي موب", "الدفع المحلي في الجزائر"],
                ["مدى · فيزا · ماستركارد", "تسوية خلال يومين عمل"],
                ["فوري (مصر) · زين كاش (العراق)", "كود دفع يصل العميل على الجوال"],
                ["STC Pay · Apple Pay", "دفع بلمسة واحدة"],
                ["تحويل بنكي مع إيصال", "تؤكد الطلب بضغطة واحدة من لوحتك"],
                ["تابي · تمارا", "٤ دفعات على العميل"],
              ].map(([a, b]) => (
                <div key={a} className="flex items-center justify-between rounded-2xl border border-line bg-ink/40 px-4 py-3">
                  <span className="text-sm font-bold text-white">{a}</span>
                  <span className="text-[11px] text-slate-400">{b}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-gradient-to-br from-ink to-night p-6">
            <p className="text-xs text-slate-400">معاينة إيصال الدفع</p>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-300">هوية بصرية كاملة</span>
                <span className="text-sm font-bold text-white">{money(249, "SAR")}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>ضريبة القيمة المضافة ١٥٪</span>
                <span>{money(37, "SAR")}</span>
              </div>
              <div className="border-t border-dashed border-line pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">الإجمالي</span>
                  <span className="text-xl font-black text-mint">{money(286, "SAR")}</span>
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3">
                <div className="grid h-28 place-items-center rounded-lg border border-dashed border-slate-300 text-xs font-bold text-slate-400">
                  رمز QR للفاتورة الضريبية
                </div>
              </div>
              <p className="text-center text-[10px] leading-5 text-slate-500">
                رقم الفاتورة ZJ-1042 · البائع: استوديو نون · الرقم الضريبي 310123456700003
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* featured */}
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="h-section">منتجات يبيعها العرب اليوم</h2>
            <p className="muted mt-2">أمثلة حقيقية من متاجر على Riggilha.</p>
          </div>
          <Link href="/explore" className="hidden text-sm font-bold text-mint hover:underline sm:block">كل المنتجات ←</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* sellers */}
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="grid gap-5 md:grid-cols-3">
          {topSellers.map((s) => (
            <Link key={s.id} href={`/store/${s.handle}`} className="card p-6 transition hover:border-mint/40">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl text-lg font-black text-ink" style={{ background: s.color }}>
                  {s.name.slice(0, 1)}
                </span>
                <div>
                  <p className="font-bold text-white">{s.name}</p>
                  <p className="text-[11px] text-slate-400">@{s.handle}</p>
                </div>
              </div>
              <p className="muted mt-4 line-clamp-2 text-sm">{s.bio}</p>
              <p className="mt-3 text-xs font-bold text-mint">زيارة المتجر ←</p>
            </Link>
          ))}
        </div>
      </section>

      {/* how you pay */}
      <section id="pricing" className="mx-auto max-w-7xl px-5 pb-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="mint">مفتوح للجميع</Badge>
          <h2 className="h-section mt-4">لا باقات. طريقتان فقط</h2>
          <p className="muted mt-3">
            سجّل وبِع أي منتج رقمي مباشرة: كتب، دورات، قوالب، خطوط، برامج، مؤثرات، أو أي ملف تريد بيعه.
            اختر الطريقة التي تناسبك: نسبة من الأرباح، أو اشتراك ثابت.
          </p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="card p-7">
            <h3 className="text-lg font-black text-white">٥٪ من الأرباح</h3>
            <p className="mt-3 text-3xl font-black text-white">بلا رسوم مقدمة</p>
            <p className="mt-1 text-xs font-bold text-gold">٥٪ فقط على كل عملية بيع</p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
              {[
                "تبدأ البيع فورًا بلا دفع",
                "العمولة تُخصم من كل بيع محصّل",
                "كل المنتجات الرقمية مسموحة",
                "تحويل الأرباح أسبوعيًا",
              ].map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span className="text-mint">✓</span> {p}
                </li>
              ))}
            </ul>
            <Link href="/signup" className="btn-ghost mt-6 w-full">ابدأ بعمولة ٥٪</Link>
          </div>

          <div className="card relative border-mint/60 p-7 shadow-glow">
            <span className="absolute -top-3 right-6 rounded-full bg-mint px-3 py-1 text-[11px] font-black text-ink">بلا عمولة على الأرباح</span>
            <h3 className="text-lg font-black text-white">اشتراك ثابت</h3>
            <p className="mt-3 text-3xl font-black text-white">{usd(9)}<span className="text-sm text-slate-400"> / شهريًا</span></p>
            <p className="mt-1 text-xs font-bold text-gold">٠٪ على كل عملية بيع</p>
            <div className="mt-5 space-y-2">
              {[
                ["شهري", usd(9)],
                ["نصف سنوي", usd(48)],
                ["سنوي", usd(75)],
              ].map(([label, price]) => (
                <div key={label} className="flex items-center justify-between rounded-2xl border border-line bg-ink/40 px-4 py-3">
                  <span className="text-sm font-bold text-white">{label}</span>
                  <span className="text-sm font-black text-mint">{price}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-slate-500">تبدّل الخطة من لوحة التحكم وقت ما تريد.</p>
            <Link href="/signup" className="btn-primary mt-4 w-full">ابدأ باشتراك</Link>
          </div>
        </div>
      </section>

      {/* faq */}
      <section className="mx-auto max-w-3xl px-5 pb-20">
        <h2 className="h-section text-center">أسئلة متكررة</h2>
        <div className="mt-8 space-y-3">
          {[
            ["هل أحتاج شركة أو سجل تجاري؟", "لا للبداية. يمكنك البيع كفرد. الرقم الضريبي مطلوب فقط إذا كنت مسجّلًا في ضريبة القيمة المضافة وتريد إصدار فاتورة ضريبية."],
            ["متى تصلني أموالي؟", "المدفوعات الإلكترونية تُسوّى خلال يومي عمل، ويمكنك طلب السحب أسبوعيًا إلى حسابك البنكي أو محفظتك."],
            ["هل يشتري العميل بلا حساب؟", "نعم. الشراء بلا تسجيل دخول، ويظهر للمشتري رابط التحميل ومفتاح الترخيص مباشرة بعد الدفع."],
            ["كيف يعمل منع القرصنة؟", "كل عملية شراء تُنشئ مفتاح ترخيص مرتبط بالبريد، وحدًا أقصى للتحميل، ويمكنك إلغاء المفتاح عند الاسترجاع."],
            ["هل تدعمون البيع للخارج؟", "نعم، تقبل البطاقات الدولية ويمكنك التسعير بعملتك المحلية مع تحويل تلقائي."],
          ].map(([q, a]) => (
            <details key={q} className="group card p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-bold text-white">
                {q}
                <span className="text-mint transition group-open:rotate-45">+</span>
              </summary>
              <p className="muted mt-3 text-sm">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="card relative overflow-hidden border-mint/25 p-10 text-center lg:p-16">
          <div className="absolute inset-0 bg-gradient-to-b from-mint/10 to-transparent" />
          <div className="relative">
            <h2 className="text-3xl font-black text-white sm:text-4xl">جاهز تبيع أول منتج رقمي الليلة؟</h2>
            <p className="muted mx-auto mt-3 max-w-xl">أنشئ متجرك في دقيقتين. لا تحتاج مبرمجًا ولا مصممًا.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="btn-primary px-8 py-3.5 text-base">ابدأ الآن مجانًا</Link>
              <Link href="/explore" className="btn-ghost px-8 py-3.5 text-base">شاهد متاجر عربية</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line/60 bg-ink/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo size="sm" />
            <p className="muted mt-3 text-xs">
              منصة جزائرية لبيع المنتجات الرقمية، موجهة للوطن العربي والمغرب الكبير. صُنعت في الجزائر.
            </p>
          </div>
          {[
            ["المنصة", ["استكشف", "الاشتراك والعمولة", "المدونة", "حالة الخدمة"]],
            ["للبائعين", ["لوحة التحكم", "اتفاقية البائع", "عمولات", "دعم واتساب"]],
            ["قانوني", ["الشروط", "الخصوصية", "سياسة الاسترجاع", "الفاتورة الضريبية"]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="text-sm font-bold text-white">{title}</p>
              <ul className="mt-3 space-y-2 text-xs text-slate-400">
                {(links as string[]).map((l) => (
                  <li key={l} className="hover:text-mint">{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line/60 py-5 text-center text-[11px] text-slate-500">
          © ٢٠٢٦ Riggilha — كل الحقوق محفوظة. منصة جزائرية. الأسعار بعملة كل متجر، والضريبة تُطبّق حسب بلد البائع.
        </div>
      </footer>
    </div>
  );
}

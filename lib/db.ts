import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./auth";
import { cfEnv, type D1 } from "./cf";
import { emptyVerification } from "./verify";
import type { Affiliate, DB, PlatformSettings, Product, Seller, SellerVerification } from "./types";

// On Freebuff Sites the whole database is one JSON row in D1 (table kv).
// On a plain Node server it stays a file in .data/db.json.
const DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "db.json");
const ROW_KEY = "db";
let schemaReady: Promise<unknown> | null = null;

/** Owner account. Created once, when the data file has no admin yet. */
const ADMIN_EMAIL = "menadlarbi10@gmail.com";
const ADMIN_PASSWORD = "menad2026";

export const DEFAULT_SETTINGS: PlatformSettings = {
  ownerName: "مناد العربي",
  contactEmail: ADMIN_EMAIL,
  contactWhatsapp: "+213673859426",
  commission: 5,
  affiliateCommission: 10,
  priceMonthly: 9,
  priceHalfYear: 48,
  priceYearly: 75,
  defaultCurrency: "DZD",
};

function demoVerification(status: SellerVerification["status"], docNumber: string, submittedDays: number): SellerVerification {
  return {
    ...emptyVerification(),
    status,
    docNumber,
    country: "الجزائر",
    submittedAt: status === "none" ? null : daysAgo(submittedDays),
    reviewedAt: status === "approved" || status === "rejected" ? daysAgo(submittedDays - 1) : null,
  };
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const sellerSpecs: Omit<Seller, "id" | "passwordHash" | "createdAt">[] = [
  {
    name: "استوديو نون",
    handle: "noonstudio",
    email: "demo@riggilha.example",
    bio: "استوديو عربي متخصص في الهوية البصرية والخطوط العربية. نصنع تصاميم تحمل روح الخط الكوفي.",
    whatsapp: "+966500000001",
    currency: "SAR",
    vatEnabled: true,
    vatNumber: "310123456700003",
    color: "#26d0a3",
    role: "seller",
    status: "active",
    commission: 5,
    billingPlan: "commission",
    subscriptionPeriod: null,
    subscriptionUntil: null,
    affiliateEnabled: true,
    affiliatePercent: 20,
    emailVerified: true,
    phone: "+213663000001",
    phoneVerified: true,
    verification: demoVerification("pending", "109876543210", 2),
  },
  {
    name: "أكاديمية مداد",
    handle: "midadacademy",
    email: "midad@riggilha.example",
    bio: "دورات عربية في التصميم والتسويق، بمحتوى عملي وأمثلة من السوق العربي.",
    whatsapp: "+971500000002",
    currency: "AED",
    vatEnabled: true,
    vatNumber: "100123456800003",
    color: "#e9b949",
    role: "seller",
    status: "active",
    commission: 5,
    billingPlan: "commission",
    subscriptionPeriod: null,
    subscriptionUntil: null,
    affiliateEnabled: true,
    affiliatePercent: 15,
    emailVerified: true,
    phone: "+213663000002",
    phoneVerified: false,
    verification: demoVerification("approved", "205432109876", 40),
  },
  {
    name: "مختبر الكود",
    handle: "codelab",
    email: "code@riggilha.example",
    bio: "أدوات وقوالب برمجية جاهزة للمطوّر العربي. كود نظيف ودعم مباشر.",
    whatsapp: "+201000000003",
    currency: "EGP",
    vatEnabled: false,
    vatNumber: "",
    color: "#7c9cff",
    role: "seller",
    status: "active",
    commission: 5,
    billingPlan: "commission",
    subscriptionPeriod: null,
    subscriptionUntil: null,
    affiliateEnabled: false,
    affiliatePercent: 10,
    emailVerified: false,
    phone: "",
    phoneVerified: false,
    verification: demoVerification("none", "", 0),
  },
];

function adminSeller(): Seller {
  return {
    id: "seller_admin",
    name: DEFAULT_SETTINGS.ownerName,
    handle: "menad",
    email: ADMIN_EMAIL,
    passwordHash: hashPassword(ADMIN_PASSWORD),
    bio: "مالك منصة Riggilha والمشرف العام عليها.",
    whatsapp: DEFAULT_SETTINGS.contactWhatsapp,
    currency: "SAR",
    vatEnabled: false,
    vatNumber: "",
    color: "#e9b949",
    role: "admin",
    status: "active",
    commission: 0,
    billingPlan: "commission",
    subscriptionPeriod: null,
    subscriptionUntil: null,
    affiliateEnabled: false,
    affiliatePercent: 0,
    emailVerified: true,
    phone: DEFAULT_SETTINGS.contactWhatsapp,
    phoneVerified: true,
    verification: demoVerification("approved", "", 300),
    createdAt: daysAgo(365),
  };
}

const sold: { slug: string; title: string; summary: string; category: string; price: number; sales: number; emoji: string; gradient: string }[] = [
  { slug: "haqiqa-identity", title: "هوية بصرية كاملة — حقيبة قوالب", summary: "٤٢ ملفًا من قوالب الهوية، جاهزة للتعديل في فيجما وإليستريتور.", category: "قوالب تصميم", price: 249, sales: 1284, emoji: "🎨", gradient: "from-emerald-500/30 via-teal-500/10 to-transparent" },
  { slug: "kufi-type", title: "خط كوفي مودرن — ٦ أوزان", summary: "خط عربي كوفي معاصر يدعم العربية واللاتينية مع أوزان من Light إلى Black.", category: "خطوط عربية", price: 180, sales: 962, emoji: "✒️", gradient: "from-amber-500/30 via-orange-500/10 to-transparent" },
  { slug: "marketing-course", title: "دورة التسويق للمتاجر العربية", summary: "٩ ساعات تدريب عملية: من أول إعلان إلى أول ١٠٠ عميل.", category: "دورات تعليمية", price: 399, sales: 741, emoji: "🎓", gradient: "from-indigo-500/30 via-blue-500/10 to-transparent" },
  { slug: "tax-dashboard", title: "لوحة الإدارة للمتاجر الإلكترونية", summary: "قالب لوحة تحكم Next.js بالعربية كامل مع RTL ووضع ليلي.", category: "برامج وأكواد", price: 549, sales: 318, emoji: "📊", gradient: "from-sky-500/30 via-cyan-500/10 to-transparent" },
  { slug: "ramadan-pack", title: "حزمة رمضان — ٥٠ قالب سوشيال", summary: "تصاميم رمضانية جاهزة للإنستقرام والستوري بخطوط عربية.", category: "قوالب تصميم", price: 129, sales: 2103, emoji: "🌙", gradient: "from-purple-500/30 via-fuchsia-500/10 to-transparent" },
  { slug: "ecom-playbook", title: "كتاب: الدليل العربي للتجارة الإلكترونية", summary: "٢٤٠ صفحة عن بناء متجر عربي مربح بطرق دفع محلية.", category: "كتب وملفات PDF", price: 89, sales: 1490, emoji: "📚", gradient: "from-rose-500/30 via-red-500/10 to-transparent" },
  { slug: "sfx-arab", title: "مؤثرات صوتية عربية — ١٢٠ ملف", summary: "أصوات أسواق وشوارع وتسجيلات ترحيب عربية بجودة استوديو.", category: "مؤثرات صوتية", price: 149, sales: 486, emoji: "🔊", gradient: "from-teal-500/30 via-emerald-500/10 to-transparent" },
  { slug: "invoice-system", title: "نظام فواتير ضريبية جاهز (ZATCA)", summary: "كود فاتورة إلكترونية مع رمز QR متوافق مع متطلبات هيئة الزكاة.", category: "بزنس ومالية", price: 699, sales: 210, emoji: "🧾", gradient: "from-lime-500/30 via-green-500/10 to-transparent" },
  { slug: "photo-presets", title: "١٢ بريسيت تصوير منزلي دافئ", summary: "بريسيت لايت روم بألوان دافئة تناسب التصوير في البيت.", category: "صور وفيديو", price: 99, sales: 655, emoji: "📷", gradient: "from-orange-500/30 via-amber-500/10 to-transparent" },
  { slug: "ux-arabic", title: "دليل تصميم تجربة المستخدم بالعربية", summary: "قواعد RTL والطباعة العربية وتجربة الاستخدام في التطبيقات العربية.", category: "كتب وملفات PDF", price: 119, sales: 830, emoji: "🧭", gradient: "from-cyan-500/30 via-sky-500/10 to-transparent" },
];

/** Two demo marketers: one for the platform, one for استوديو نون. */
export function demoAffiliates(): Affiliate[] {
  return [
    {
      id: "aff_1",
      name: "سمير بن يوسف",
      email: "samir@riggilha.example",
      passwordHash: hashPassword("riggilha1234"),
      code: "MAGHREB10",
      sellerId: null,
      percent: null,
      status: "active",
      sales: 14,
      earnings: 1480,
      createdAt: daysAgo(120),
    },
    {
      id: "aff_2",
      name: "ياسمين بوزيد",
      email: "yasmin@riggilha.example",
      passwordHash: hashPassword("riggilha1234"),
      code: "SOUK10",
      sellerId: "seller_1",
      percent: 20,
      status: "active",
      sales: 6,
      earnings: 420,
      createdAt: daysAgo(45),
    },
  ];
}

function seed(): DB {
  const sellers: Seller[] = sellerSpecs.map((s, i) => ({
    ...s,
    id: `seller_${i + 1}`,
    passwordHash: hashPassword(i === 0 ? "demo1234" : "riggilha1234"),
    createdAt: daysAgo(220 - i * 30),
  }));

  const products: Product[] = sold.map((p, i) => {
    const seller = sellers[i % sellers.length];
    return {
      id: `prod_${i + 1}`,
      sellerId: seller.id,
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      description:
        "منتج رقمي جاهز للتحميل الفوري بعد الدفع. تحصل على رابط تحميل دائم، تحديثات مجانية، ومفتاح ترخيص شخصي. الدعم متاح عبر واتساب لمدة ٦ أشهر من تاريخ الشراء.",
      price: p.price,
      compareAt: i % 3 === 0 ? Math.round(p.price * 1.4) : null,
      currency: seller.currency,
      category: p.category,
      emoji: p.emoji,
      gradient: p.gradient,
      fileUrl: `https://cdn.riggilha.example/files/${p.slug}.zip`,
      fileName: `${p.slug}.zip`,
      status: "published",
      sales: p.sales,
      income: p.sales * p.price,
      rating: [4.9, 4.8, 4.7, 4.6, 4.9, 4.5, 4.8, 4.7, 4.6, 4.9][i],
      reviewCount: Math.round(p.sales * 0.07),
      tags: ["تحميل فوري", "تحديثات مجانية", "دعم عربي"],
      createdAt: daysAgo(180 - i * 9),
    };
  });

  const orders = [] as DB["orders"];
  let n = 1;
  const buyers = [
    ["نورة القحطاني", "noura@example.com", "السعودية"],
    ["أحمد ماهر", "ahmed@example.com", "مصر"],
    ["ليلى بن علي", "layla@example.com", "الإمارات"],
    ["يوسف مراد", "yousef@example.com", "المغرب"],
    ["سارة العتيبي", "sara@example.com", "الكويت"],
    ["عمر الحسن", "omar@example.com", "الأردن"],
    ["مريم جاسم", "maryam@example.com", "العراق"],
    ["خالد الدوسري", "khaled@example.com", "السعودية"],
  ];
  for (let i = 0; i < 26; i++) {
    const p = products[i % products.length];
    const b = buyers[i % buyers.length];
    const seller = sellers.find((s) => s.id === p.sellerId)!;
    const vat = seller.vatEnabled ? Math.round(p.price * 0.15) : 0;
    orders.push({
      id: `order_${i + 1}`,
      number: `ZJ-${1000 + i}`,
      productId: p.id,
      sellerId: p.sellerId,
      buyerName: b[0],
      buyerEmail: b[1],
      buyerCountry: b[2],
      amount: p.price,
      vat,
      currency: p.currency,
      method: (["mada", "applepay", "stcpay", "tabby", "fawry", "bank"] as const)[i % 6],
      status: i % 11 === 0 ? "pending" : i % 17 === 0 ? "refunded" : "paid",
      licenseKey: `ZJ-${p.slug.slice(0, 3).toUpperCase()}-${(1000 + n++).toString(36).toUpperCase()}-9F2A`,
      discountCode: i % 5 === 0 ? "WELCOME10" : null,
      affiliateCode: i % 4 === 1 ? "SOUK10" : null,
      affiliateEarning: i % 4 === 1 ? Math.round(p.price * 0.1) : 0,
      createdAt: daysAgo(Math.floor(i * 2.4)),
    });
  }

  const discounts: DB["discounts"] = [
    { id: "disc_1", sellerId: "seller_1", code: "WELCOME10", percent: 10, active: true, uses: 34, maxUses: 500, createdAt: daysAgo(60) },
    { id: "disc_2", sellerId: "seller_1", code: "RAMADAN25", percent: 25, active: true, uses: 88, maxUses: 200, createdAt: daysAgo(30) },
    { id: "disc_3", sellerId: "seller_2", code: "MIDAD15", percent: 15, active: false, uses: 12, maxUses: 100, createdAt: daysAgo(90) },
  ];

  const reviews: DB["reviews"] = [
    { id: "rev_1", productId: "prod_1", author: "هند السالم", country: "السعودية", rating: 5, body: "أفضل حزمة هوية استخدمتها. الملفات منظمة والخطوط رائعة.", createdAt: daysAgo(12) },
    { id: "rev_2", productId: "prod_1", author: "طارق ناصر", country: "الإمارات", rating: 5, body: "وفرت علي أسبوعين من العمل. الدعم رد خلال دقائق على واتساب.", createdAt: daysAgo(20) },
    { id: "rev_3", productId: "prod_3", author: "سمير فؤاد", country: "مصر", rating: 4, body: "محتوى عملي جدًا وأمثلة من السوق العربي، تمنيت أمثلة أكثر عن العراق.", createdAt: daysAgo(8) },
    { id: "rev_4", productId: "prod_2", author: "لمى الخالدي", country: "الكويت", rating: 5, body: "الخط كوفي أنيق ويشتغل ممتاز على الويب والتطبيقات.", createdAt: daysAgo(3) },
  ];

  const affiliates: Affiliate[] = demoAffiliates();

  return {
    sellers: [adminSeller(), ...sellers],
    products,
    orders,
    discounts,
    reviews,
    affiliates,
    settings: { ...DEFAULT_SETTINGS },
  };
}

/** Fill fields added after the first release, so old data files keep working. */
function normalize(db: DB): boolean {
  let changed = false;
  if (!db.settings) {
    db.settings = { ...DEFAULT_SETTINGS };
    changed = true;
  } else {
    for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof PlatformSettings)[]) {
      if (db.settings[key] === undefined || db.settings[key] === null) {
        (db.settings as Record<string, unknown>)[key] = DEFAULT_SETTINGS[key];
        changed = true;
      }
    }
  }
  db.sellers.forEach((s) => {
    if (!s.role) {
      s.role = s.email === ADMIN_EMAIL ? "admin" : "seller";
      changed = true;
    }
    if (!s.status) {
      s.status = "active";
      changed = true;
    }
    if (typeof s.commission !== "number") {
      s.commission = s.role === "admin" ? 0 : db.settings.commission;
      changed = true;
    }
    // First run of the plan system: every store starts on the 5% profit fee.
    if (s.billingPlan !== "commission" && s.billingPlan !== "subscription") {
      s.billingPlan = "commission";
      s.subscriptionPeriod = null;
      s.subscriptionUntil = null;
      if (s.role !== "admin") s.commission = db.settings.commission;
      changed = true;
    }
    if (s.subscriptionPeriod === undefined) {
      s.subscriptionPeriod = null;
      changed = true;
    }
    if (s.subscriptionUntil === undefined) {
      s.subscriptionUntil = null;
      changed = true;
    }
    if (typeof s.affiliateEnabled !== "boolean") {
      s.affiliateEnabled = false;
      changed = true;
    }
    if (typeof s.affiliatePercent !== "number") {
      s.affiliatePercent = 15;
      changed = true;
    }
    if (typeof s.emailVerified !== "boolean") {
      s.emailVerified = s.role === "admin";
      changed = true;
    }
    if (typeof s.phone !== "string") {
      s.phone = "";
      changed = true;
    }
    if (typeof s.phoneVerified !== "boolean") {
      s.phoneVerified = false;
      changed = true;
    }
    if (!s.verification) {
      s.verification = emptyVerification();
      changed = true;
    }
  });
  if (!db.affiliates || db.affiliates.length === 0) {
    const taken = new Set(db.sellers.map((s) => s.email));
    db.affiliates = demoAffiliates().filter((a) => !taken.has(a.email));
    changed = true;
  }
  db.orders.forEach((o) => {
    if (o.affiliateCode === undefined) {
      o.affiliateCode = null;
      changed = true;
    }
    if (typeof o.affiliateEarning !== "number") {
      o.affiliateEarning = 0;
      changed = true;
    }
  });
  if (!db.sellers.some((s) => s.role === "admin")) {
    db.sellers.unshift(adminSeller());
    changed = true;
  }
  return changed;
}

function ensureSchema(d1: D1) {
  if (!schemaReady) {
    schemaReady = d1
      .prepare("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
      .run()
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  return schemaReady;
}

async function readRaw(d1: D1 | undefined): Promise<string | null> {
  if (d1) {
    await ensureSchema(d1);
    const row = await d1.prepare("SELECT value FROM kv WHERE key = ?").bind(ROW_KEY).first<{ value: string }>();
    return row?.value ?? null;
  }
  try {
    return fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8") : null;
  } catch {
    return null;
  }
}

async function writeRaw(d1: D1 | undefined, value: string) {
  if (d1) {
    await ensureSchema(d1);
    await d1
      .prepare("INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .bind(ROW_KEY, value)
      .run();
    return;
  }
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(FILE, value, "utf8");
}

export async function readDB(): Promise<DB> {
  const d1 = cfEnv()?.DB;
  const raw = await readRaw(d1);
  if (raw) {
    let db: DB | null = null;
    try {
      db = JSON.parse(raw) as DB;
    } catch {
      db = null;
    }
    if (db) {
      const changed = normalize(db);
      if (changed) await writeDB(db);
      return db;
    }
  }
  const db = seed();
  normalize(db);
  await writeDB(db);
  return db;
}

export async function writeDB(db: DB) {
  await writeRaw(cfEnv()?.DB, JSON.stringify(db, null, 2));
}

export async function updateDB(fn: (db: DB) => void): Promise<DB> {
  const db = await readDB();
  fn(db);
  await writeDB(db);
  return db;
}

export const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function slugify(input: string) {
  const base = input
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\u0621-\u064Aa-zA-Z0-9-]/g, "")
    .toLowerCase()
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `item-${Math.random().toString(36).slice(2, 7)}`;
}

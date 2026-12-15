export type Currency = "DZD" | "SAR" | "AED" | "EGP" | "KWD" | "QAR" | "MAD" | "TND" | "JOD" | "IQD";

export type VerificationStatus = "none" | "pending" | "approved" | "rejected";

export type VerificationDoc = "national_id" | "passport" | "residence";

export type SellerVerification = {
  status: VerificationStatus;
  docType: VerificationDoc;
  docNumber: string;
  country: string;
  /** /api/uploads/<file> paths. */
  docFront: string | null;
  docBack: string | null;
  /** Face photo, compared with the document photo by the admin. */
  selfie: string | null;
  note: string;
  submittedAt: string | null;
  reviewedAt: string | null;
};

export type Seller = {
  id: string;
  name: string;
  handle: string;
  email: string;
  passwordHash: string;
  bio: string;
  whatsapp: string;
  currency: Currency;
  vatEnabled: boolean;
  vatNumber: string;
  color: string;
  role: "admin" | "seller";
  status: "active" | "suspended";
  /** Platform commission on each paid order, in percent. 0 when the store pays a subscription. */
  commission: number;
  /** How the store pays riggilha: a percent of profits, or a fixed subscription. */
  billingPlan: BillingPlan;
  /** Paid period. null when the store uses the commission plan. */
  subscriptionPeriod: SubscriptionPeriod | null;
  /** End of the paid period (ISO date). null = no subscription. */
  subscriptionUntil: string | null;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
  verification: SellerVerification;
  /** Short codes, cleared after a correct code. */
  emailCode?: string | null;
  emailCodeUntil?: string | null;
  phoneCode?: string | null;
  phoneCodeUntil?: string | null;
  /** Store affiliate program (التسويق بالعمولة) for this seller's products. */
  affiliateEnabled: boolean;
  affiliatePercent: number;
  createdAt: string;
};

export type BillingPlan = "commission" | "subscription";

export type SubscriptionPeriod = "monthly" | "halfYear" | "yearly";

export type Affiliate = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  /** Public referral code, used as ?ref=CODE in product links. */
  code: string;
  /** null = platform program. Otherwise the store that runs this program. */
  sellerId: string | null;
  /** Commission percent for a store program. null = platform default. */
  percent: number | null;
  status: "active" | "paused";
  sales: number;
  earnings: number;
  createdAt: string;
};

export type Product = {
  id: string;
  sellerId: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  price: number;
  compareAt: number | null;
  currency: Currency;
  category: string;
  emoji: string;
  gradient: string;
  fileUrl: string;
  fileName: string;
  status: "published" | "draft";
  sales: number;
  income: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  createdAt: string;
};

export type PaymentMethod =
  | "mada"
  | "cib"
  | "baridmob"
  | "cashplus"
  | "applepay"
  | "stcpay"
  | "fawry"
  | "zaincash"
  | "bank"
  | "tabby";

export type Order = {
  id: string;
  number: string;
  productId: string;
  sellerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerCountry: string;
  amount: number;
  vat: number;
  currency: Currency;
  method: PaymentMethod;
  status: "paid" | "pending" | "refunded";
  licenseKey: string;
  discountCode: string | null;
  /** Referral code that drove this order, if any. */
  affiliateCode: string | null;
  /** Amount earned by that affiliate on this order. */
  affiliateEarning: number;
  createdAt: string;
};

export type Discount = {
  id: string;
  sellerId: string;
  code: string;
  percent: number;
  active: boolean;
  uses: number;
  maxUses: number;
  createdAt: string;
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  country: string;
  rating: number;
  body: string;
  createdAt: string;
};

export type PlatformSettings = {
  ownerName: string;
  contactEmail: string;
  contactWhatsapp: string;
  /** Default commission for new stores, in percent. */
  commission: number;
  /** Commission for platform affiliates, in percent. */
  affiliateCommission: number;
  /** Subscription prices in US dollars. */
  priceMonthly: number;
  priceHalfYear: number;
  priceYearly: number;
  defaultCurrency: Currency;
};

export type DB = {
  sellers: Seller[];
  products: Product[];
  orders: Order[];
  discounts: Discount[];
  reviews: Review[];
  affiliates: Affiliate[];
  settings: PlatformSettings;
};

export const VERIFICATION_DOCS: { id: VerificationDoc; label: string; note: string }[] = [
  { id: "national_id", label: "بطاقة وطنية", note: "الوجه الأمامي والخلفي" },
  { id: "passport", label: "جواز سفر", note: "صفحة الصورة" },
  { id: "residence", label: "بطاقة إقامة", note: "الوجه الأمامي والخلفي" },
];

export const ARAB_COUNTRIES = [
  "الجزائر",
  "المغرب",
  "تونس",
  "ليبيا",
  "موريتانيا",
  "مصر",
  "السعودية",
  "الإمارات",
  "قطر",
  "الكويت",
  "البحرين",
  "عمان",
  "الأردن",
  "لبنان",
  "سوريا",
  "العراق",
  "فلسطين",
  "اليمن",
  "السودان",
];

export const SUBSCRIPTION_PLANS: {
  id: SubscriptionPeriod;
  label: string;
  months: number;
  priceKey: "priceMonthly" | "priceHalfYear" | "priceYearly";
  note: string;
}[] = [
  { id: "monthly", label: "شهري", months: 1, priceKey: "priceMonthly", note: "تجديد كل شهر" },
  { id: "halfYear", label: "نصف سنوي", months: 6, priceKey: "priceHalfYear", note: "٦ أشهر دفعة واحدة" },
  { id: "yearly", label: "سنوي", months: 12, priceKey: "priceYearly", note: "أفضل قيمة" },
];

export const CURRENCIES: { code: Currency; label: string }[] = [
  { code: "DZD", label: "دينار جزائري" },
  { code: "SAR", label: "ريال سعودي" },
  { code: "AED", label: "درهم إماراتي" },
  { code: "EGP", label: "جنيه مصري" },
  { code: "KWD", label: "دينار كويتي" },
  { code: "QAR", label: "ريال قطري" },
  { code: "MAD", label: "درهم مغربي" },
  { code: "TND", label: "دينار تونسي" },
  { code: "JOD", label: "دينار أردني" },
  { code: "IQD", label: "دينار عراقي" },
];

export const CATEGORIES = [
  "كتب وملفات PDF",
  "دورات تعليمية",
  "قوالب تصميم",
  "برامج وأكواد",
  "خطوط عربية",
  "مؤثرات صوتية",
  "صور وفيديو",
  "بزنس ومالية",
  "أي منتج رقمي آخر",
];

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  note: string;
  icon: string;
  instant: boolean;
  countries: string;
}[] = [
  { id: "cib", label: "الذهبية / CIB", note: "البطاقة الجزائرية للدفع", icon: "🇩🇿", instant: true, countries: "الجزائر" },
  { id: "baridmob", label: "بريدي موب", note: "تطبيق بريد الجزائر", icon: "📮", instant: true, countries: "الجزائر" },
  { id: "mada", label: "مدى / فيزا / ماستركارد", note: "بطاقات محلية ودولية", icon: "💳", instant: true, countries: "كل الدول" },
  { id: "cashplus", label: "Cash Plus", note: "شبكة الدفع المغربية", icon: "🇲🇦", instant: true, countries: "المغرب" },
  { id: "applepay", label: "Apple Pay", note: "دفع بلمسة واحدة", icon: "", instant: true, countries: "الخليج ومصر" },
  { id: "stcpay", label: "STC Pay", note: "محفظة رقمية سعودية", icon: "📱", instant: true, countries: "السعودية" },
  { id: "fawry", label: "فوري", note: "كود دفع من أي فرع", icon: "🏪", instant: true, countries: "مصر" },
  { id: "zaincash", label: "زين كاش", note: "محفظة عراقية", icon: "💚", instant: true, countries: "العراق" },
  { id: "tabby", label: "تابي / تمارا", note: "قسّمها على 4 دفعات", icon: "🧾", instant: true, countries: "الخليج" },
  { id: "bank", label: "تحويل بنكي", note: "ارفع الإيصال ونؤكد يدويًا", icon: "🏦", instant: false, countries: "كل الدول" },
];

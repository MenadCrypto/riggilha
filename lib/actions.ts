"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createSession,
  destroySession,
  hashPassword,
  rememberPurchase,
  requireAdmin,
  requireSeller,
  verifyPassword,
} from "./auth";
import { readDB, slugify, uid, updateDB } from "./db";
import { fulfilOrder } from "./orders";
import { sendVerificationEmail } from "./email";
import { createTapCharge, paymentsEnabled } from "./payments";
import {
  codeValid,
  emptyVerification,
  normalizePhone,
  saveDataUrl,
  saveUpload,
  sendSmsCode,
  sixDigits,
} from "./verify";
import type { Currency, PaymentMethod, Product, VerificationDoc } from "./types";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/* ------------------------------- auth ------------------------------- */

export async function signupAction(fd: FormData) {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  if (!name || !email || password.length < 6) {
    redirect("/signup?error=1");
  }
  const db = await readDB();
  if (db.sellers.some((s) => s.email === email)) redirect("/signup?error=email");

  const id = uid("seller");
  const baseHandle = slugify(str(fd, "handle") || name) || id;
  let handle = baseHandle;
  let i = 1;
  while (db.sellers.some((s) => s.handle === handle)) handle = `${baseHandle}${i++}`;

  await updateDB((d) => {
    d.sellers.push({
      id,
      name,
      email,
      handle,
      passwordHash: hashPassword(password),
      bio: "بائع جديد على Riggilha.",
      whatsapp: "",
      currency: db.settings.defaultCurrency,
      vatEnabled: false,
      vatNumber: "",
      color: "#26d0a3",
      role: "seller",
      status: "active",
      commission: db.settings?.commission ?? 5,
      billingPlan: "commission",
      subscriptionPeriod: null,
      subscriptionUntil: null,
      affiliateEnabled: false,
      affiliatePercent: 15,
      emailVerified: false,
      phone: "",
      phoneVerified: false,
      verification: emptyVerification(),
      createdAt: new Date().toISOString(),
    });
  });
  await createSession(id);
  redirect("/dashboard");
}

export async function loginAction(fd: FormData) {
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const db = await readDB();
  const seller = db.sellers.find((s) => s.email === email);
  if (seller && verifyPassword(password, seller.passwordHash)) {
    if (seller.status === "suspended") redirect("/login?error=suspended");
    await createSession(seller.id);
    redirect(seller.role === "admin" ? "/admin" : "/dashboard");
  }
  const affiliate = db.affiliates.find((a) => a.email === email);
  if (affiliate && verifyPassword(password, affiliate.passwordHash)) {
    await createSession(affiliate.id);
    redirect("/partner");
  }
  redirect("/login?error=1");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

/* ------------------------------ products ---------------------------- */

function productPayload(fd: FormData) {
  const price = Math.max(0, Number(str(fd, "price")) || 0);
  const compareAt = Number(str(fd, "compareAt")) || 0;
  return {
    title: str(fd, "title"),
    summary: str(fd, "summary"),
    description: str(fd, "description"),
    price,
    compareAt: compareAt > price ? compareAt : null,
    currency: (str(fd, "currency") || "SAR") as Currency,
    category: str(fd, "category") || "كتب وملفات PDF",
    emoji: str(fd, "emoji") || "📦",
    fileUrl: str(fd, "fileUrl"),
    fileName: str(fd, "fileName") || "file.zip",
    status: (str(fd, "status") === "draft" ? "draft" : "published") as Product["status"],
    tags: str(fd, "tags")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  };
}

export async function createProductAction(fd: FormData) {
  const seller = await requireSeller();
  const data = productPayload(fd);
  if (!data.title) redirect("/dashboard/products/new?error=1");
  const db = await readDB();
  const base = slugify(data.title);
  let slug = base;
  let i = 1;
  while (db.products.some((p) => p.slug === slug)) slug = `${base}-${i++}`;
  await updateDB((d) => {
    d.products.unshift({
      ...data,
      id: uid("prod"),
      sellerId: seller.id,
      slug,
      gradient: "from-emerald-500/30 via-teal-500/10 to-transparent",
      sales: 0,
      income: 0,
      rating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/dashboard/products");
  revalidatePath("/explore");
  redirect("/dashboard/products");
}

export async function updateProductAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  const data = productPayload(fd);
  await updateDB((d) => {
    const p = d.products.find((x) => x.id === id && x.sellerId === seller.id);
    if (p) Object.assign(p, data);
  });
  revalidatePath("/dashboard/products");
  redirect("/dashboard/products");
}

export async function toggleProductAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    const p = d.products.find((x) => x.id === id && x.sellerId === seller.id);
    if (p) p.status = p.status === "published" ? "draft" : "published";
  });
  revalidatePath("/dashboard/products");
}

export async function deleteProductAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    d.products = d.products.filter((p) => !(p.id === id && p.sellerId === seller.id));
  });
  revalidatePath("/dashboard/products");
}

/* ------------------------------ discounts --------------------------- */

export async function createDiscountAction(fd: FormData) {
  const seller = await requireSeller();
  const code = str(fd, "code").toUpperCase().replace(/\s/g, "");
  const percent = Math.min(90, Math.max(1, Number(str(fd, "percent")) || 10));
  const maxUses = Math.max(1, Number(str(fd, "maxUses")) || 100);
  if (!code) redirect("/dashboard/discounts?error=1");
  await updateDB((d) => {
    d.discounts.unshift({
      id: uid("disc"),
      sellerId: seller.id,
      code,
      percent,
      active: true,
      uses: 0,
      maxUses,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/dashboard/discounts");
}

export async function toggleDiscountAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    const x = d.discounts.find((v) => v.id === id && v.sellerId === seller.id);
    if (x) x.active = !x.active;
  });
  revalidatePath("/dashboard/discounts");
}

export async function deleteDiscountAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    d.discounts = d.discounts.filter((v) => !(v.id === id && v.sellerId === seller.id));
  });
  revalidatePath("/dashboard/discounts");
}

/* ------------------------------- settings --------------------------- */

export async function saveSettingsAction(fd: FormData) {
  const seller = await requireSeller();
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    s.name = str(fd, "name") || s.name;
    s.bio = str(fd, "bio");
    s.whatsapp = str(fd, "whatsapp");
    s.currency = (str(fd, "currency") || s.currency) as Currency;
    s.vatEnabled = str(fd, "vatEnabled") === "on";
    s.vatNumber = str(fd, "vatNumber");
  });
  revalidatePath("/dashboard/settings");
  redirect("/dashboard/settings?saved=1");
}

/* --------------------------- verification --------------------------- */

const CODE_MINUTES = 15;
const codeUntil = () => new Date(Date.now() + CODE_MINUTES * 60 * 1000).toISOString();

/** Email: send a 6 digit code. Without RESEND_API_KEY the code shows on the page. */
export async function sendEmailCodeAction() {
  const seller = await requireSeller();
  const code = sixDigits();
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    s.emailCode = code;
    s.emailCodeUntil = codeUntil();
  });
  const sent = await sendVerificationEmail(seller.email, code);
  redirect(`/dashboard/verify?sent=email${sent ? "" : `&code=${code}`}`);
}

export async function verifyEmailAction(fd: FormData) {
  const seller = await requireSeller();
  const code = str(fd, "code");
  if (!codeValid(code, seller.emailCode, seller.emailCodeUntil)) {
    redirect("/dashboard/verify?error=email");
  }
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    s.emailVerified = true;
    s.emailCode = null;
    s.emailCodeUntil = null;
  });
  revalidatePath("/dashboard/verify");
  redirect("/dashboard/verify?done=email");
}

/** Phone: send a 6 digit code by SMS. Without SENT keys the code shows on the page. */
export async function sendPhoneCodeAction(fd: FormData) {
  const seller = await requireSeller();
  const phone = normalizePhone(str(fd, "phone"));
  if (phone.replace(/\D/g, "").length < 8) redirect("/dashboard/verify?error=phone");
  const code = sixDigits();
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    s.phone = phone;
    s.phoneCode = code;
    s.phoneCodeUntil = codeUntil();
  });
  const sent = await sendSmsCode(phone, code);
  redirect(`/dashboard/verify?sent=phone${sent ? "" : `&code=${code}`}`);
}

export async function verifyPhoneAction(fd: FormData) {
  const seller = await requireSeller();
  const code = str(fd, "code");
  if (!codeValid(code, seller.phoneCode, seller.phoneCodeUntil)) {
    redirect("/dashboard/verify?error=phone");
  }
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    s.phoneVerified = true;
    s.phoneCode = null;
    s.phoneCodeUntil = null;
  });
  revalidatePath("/dashboard/verify");
  redirect("/dashboard/verify?done=phone");
}

/** ID document photos plus a face photo. The owner reviews them. */
export async function submitVerificationAction(fd: FormData) {
  const seller = await requireSeller();
  const docType = (["national_id", "passport", "residence"] as const).find((t) => t === str(fd, "docType")) ?? "national_id";
  const docNumber = str(fd, "docNumber");
  const country = str(fd, "country") || "الجزائر";
  const docFrontFile = fd.get("docFront");
  const docBackFile = fd.get("docBack");
  const selfieFile = fd.get("selfieFile");
  const selfieData = str(fd, "selfieData");
  if (!docNumber) redirect("/dashboard/verify?error=doc");

  try {
    const docFront =
      docFrontFile instanceof File && docFrontFile.size > 0 ? await saveUpload(docFrontFile, `${seller.id}_doc`) : null;
    const docBack =
      docBackFile instanceof File && docBackFile.size > 0 ? await saveUpload(docBackFile, `${seller.id}_back`) : null;
    const selfie =
      selfieFile instanceof File && selfieFile.size > 0
        ? await saveUpload(selfieFile, `${seller.id}_face`)
        : selfieData
          ? await saveDataUrl(selfieData, `${seller.id}_face`)
          : null;

    const current = (await readDB()).sellers.find((x) => x.id === seller.id);
    if (!docFront && !current?.verification.docFront) redirect("/dashboard/verify?error=files");
    if (!selfie && !current?.verification.selfie) redirect("/dashboard/verify?error=files");

    await updateDB((d) => {
      const s = d.sellers.find((x) => x.id === seller.id);
      if (!s) return;
      s.verification = {
        status: "pending",
        docType: docType as VerificationDoc,
        docNumber,
        country,
        docFront: docFront ?? s.verification.docFront,
        docBack: docBack ?? s.verification.docBack,
        selfie: selfie ?? s.verification.selfie,
        note: "",
        submittedAt: new Date().toISOString(),
        reviewedAt: null,
      };
    });
  } catch (err) {
    console.error("[verify] upload failed", err);
    redirect("/dashboard/verify?error=size");
  }

  revalidatePath("/dashboard/verify");
  revalidatePath("/admin/verifications");
  redirect("/dashboard/verify?done=doc");
}

/** Owner approves or rejects a submitted document. */
export async function reviewVerificationAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const decision = str(fd, "decision") === "approve" ? "approved" : "rejected";
  const note = str(fd, "note");
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === id);
    if (!s) return;
    s.verification.status = decision;
    s.verification.note = note;
    s.verification.reviewedAt = new Date().toISOString();
  });
  revalidatePath("/admin/verifications");
  revalidatePath("/admin/sellers");
  redirect("/admin/verifications?saved=1");
}

/* -------------------------------- plan ------------------------------ */

/** Seller picks one of the two ways to work: 5% of profits, or a paid subscription. */
export async function changePlanAction(fd: FormData) {
  const seller = await requireSeller();
  const plan = str(fd, "plan") === "subscription" ? "subscription" : "commission";
  const period = (["monthly", "halfYear", "yearly"] as const).find((p) => p === str(fd, "period"));

  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    if (plan === "commission") {
      s.billingPlan = "commission";
      s.commission = d.settings.commission;
      s.subscriptionPeriod = null;
      s.subscriptionUntil = null;
      return;
    }
    const months = period === "monthly" ? 1 : period === "yearly" ? 12 : 6;
    const until = new Date();
    until.setMonth(until.getMonth() + months);
    s.billingPlan = "subscription";
    s.commission = 0;
    s.subscriptionPeriod = period ?? "monthly";
    s.subscriptionUntil = until.toISOString();
  });
  revalidatePath("/dashboard/settings");
  revalidatePath("/admin/sellers");
  redirect("/dashboard/settings?saved=plan");
}

/* ------------------------------- checkout --------------------------- */

export async function checkoutAction(fd: FormData) {
  const productId = str(fd, "productId");
  const db = await readDB();
  const product = (await readDB()).products.find((p) => p.id === productId);
  if (!product) redirect("/explore");
  const seller = db.sellers.find((s) => s.id === product.sellerId);
  if (!seller) redirect("/explore");

  const buyerName = str(fd, "buyerName");
  const buyerEmail = str(fd, "buyerEmail");
  const method = (str(fd, "method") || "cib") as PaymentMethod;
  const discountCode = str(fd, "discountCode").toUpperCase();
  const refCode = str(fd, "ref").toUpperCase();
  if (!buyerName || !buyerEmail) redirect(`/checkout/${product.id}?error=fields`);

  const discount = db.discounts.find(
    (d) => d.sellerId === seller.id && d.code === discountCode && d.active && d.uses < d.maxUses,
  );
  const amount = discount ? Math.round(product.price * (1 - discount.percent / 100)) : product.price;
  const vat = seller.vatEnabled ? Math.round(amount * 0.15) : 0;
  const affiliate = refCode
    ? db.affiliates.find(
        (a) =>
          a.code === refCode &&
          a.status === "active" &&
          (a.sellerId === null || a.sellerId === seller.id),
      )
    : undefined;
  const affiliateEarning = affiliate
    ? Math.round((amount * (affiliate.percent ?? db.settings.affiliateCommission)) / 100)
    : 0;
  const orderId = uid("order");
  const number = `ZJ-${Math.floor(10000 + Math.random() * 89999)}`;

  await updateDB((d) => {
    d.orders.unshift({
      id: orderId,
      number,
      productId: product.id,
      sellerId: seller.id,
      buyerName,
      buyerEmail,
      buyerCountry: str(fd, "buyerCountry") || "الجزائر",
      amount,
      vat,
      currency: product.currency,
      method,
      status: "pending",
      licenseKey: `ZJ-${product.slug.slice(0, 3).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      discountCode: discount ? discount.code : null,
      affiliateCode: affiliate ? affiliate.code : null,
      affiliateEarning,
      createdAt: new Date().toISOString(),
    });
  });

  await rememberPurchase(orderId);

  // Bank transfer: the seller confirms the receipt by hand.
  if (method === "bank") redirect(`/receipt/${orderId}`);

  // Real gateway: the buyer pays on the hosted page, then returns to /payment/return.
  if (paymentsEnabled(product.currency)) {
    const charge = await createTapCharge({
      orderId,
      number,
      amount: amount + vat,
      currency: product.currency,
      description: `${product.title} — ${seller.name}`,
      buyerName,
      buyerEmail,
    });
    if ("url" in charge) redirect(charge.url);
    console.error("[checkout] tap charge failed:", charge.error);
    redirect(`/checkout/${product.id}?error=payment`);
  }

  // No gateway keys: keep the demo flow, mark the order paid at once.
  await fulfilOrder(orderId);
  redirect(`/receipt/${orderId}`);
}

export async function markOrderPaidAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  const order = (await readDB()).orders.find((o) => o.id === id && o.sellerId === seller.id);
  if (order && order.status === "pending") {
    await fulfilOrder(order.id);
  }
  revalidatePath("/dashboard/orders");
}

export async function refundOrderAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    const o = d.orders.find((x) => x.id === id && x.sellerId === seller.id);
    if (o && o.status === "paid") o.status = "refunded";
  });
  revalidatePath("/dashboard/orders");
}

/* -------------------------------- admin ------------------------------ */

export async function setSellerStatusAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === id);
    if (!s || s.id === admin.id) return;
    s.status = s.status === "suspended" ? "active" : "suspended";
  });
  revalidatePath("/admin/sellers");
}

export async function setSellerCommissionAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const commission = Math.min(50, Math.max(0, Number(str(fd, "commission")) || 0));
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === id);
    if (s) s.commission = commission;
  });
  revalidatePath("/admin/sellers");
  redirect("/admin/sellers?saved=1");
}

export async function adminToggleProductAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateDB((d) => {
    const p = d.products.find((x) => x.id === id);
    if (p) p.status = p.status === "published" ? "draft" : "published";
  });
  revalidatePath("/admin/products");
  revalidatePath("/explore");
}

export async function adminDeleteProductAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateDB((d) => {
    d.products = d.products.filter((p) => p.id !== id);
  });
  revalidatePath("/admin/products");
  revalidatePath("/explore");
}

export async function adminMarkPaidAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const order = (await readDB()).orders.find((o) => o.id === id);
  if (order && order.status === "pending") await fulfilOrder(order.id);
  revalidatePath("/admin/orders");
}

export async function adminRefundAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateDB((d) => {
    const o = d.orders.find((x) => x.id === id);
    if (o && o.status === "paid") o.status = "refunded";
  });
  revalidatePath("/admin/orders");
}

export async function savePlatformSettingsAction(fd: FormData) {
  await requireAdmin();
  await updateDB((d) => {
    d.settings.ownerName = str(fd, "ownerName") || d.settings.ownerName;
    d.settings.contactEmail = str(fd, "contactEmail") || d.settings.contactEmail;
    d.settings.contactWhatsapp = str(fd, "contactWhatsapp") || d.settings.contactWhatsapp;
    d.settings.commission = Math.min(50, Math.max(0, Number(str(fd, "commission")) || 0));
    d.settings.affiliateCommission = Math.min(50, Math.max(1, Number(str(fd, "affiliateCommission")) || 10));
    d.settings.priceMonthly = Math.max(0, Number(str(fd, "priceMonthly")) || 9);
    d.settings.priceHalfYear = Math.max(0, Number(str(fd, "priceHalfYear")) || 48);
    d.settings.priceYearly = Math.max(0, Number(str(fd, "priceYearly")) || 75);
    d.settings.defaultCurrency = (str(fd, "defaultCurrency") || d.settings.defaultCurrency) as Currency;
  });
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

/* ------------------------------ affiliates --------------------------- */

function affiliateCode(name: string, db: { affiliates: { code: string }[] }) {
  const base = slugify(name).replace(/-/g, "").slice(0, 6).toUpperCase() || "PROMO";
  let code = `${base}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
  while (db.affiliates.some((a) => a.code === code)) {
    code = `${base}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
  }
  return code;
}

/** Any marketer can join the platform program from /affiliate. */
export async function joinAffiliateAction(fd: FormData) {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  if (!name || !email || password.length < 6) redirect("/affiliate?error=fields");
  const db = await readDB();
  if (db.affiliates.some((a) => a.email === email) || db.sellers.some((s) => s.email === email)) {
    redirect("/affiliate?error=exists");
  }
  const id = uid("aff");
  await updateDB((d) => {
    d.affiliates.unshift({
      id,
      name,
      email,
      passwordHash: hashPassword(password),
      code: affiliateCode(name, d),
      sellerId: null,
      percent: null,
      status: "active",
      sales: 0,
      earnings: 0,
      createdAt: new Date().toISOString(),
    });
  });
  await createSession(id);
  redirect("/partner");
}

/** Seller turns the store program on or off and sets its percent. */
export async function saveAffiliateProgramAction(fd: FormData) {
  const seller = await requireSeller();
  const percent = Math.min(50, Math.max(1, Number(str(fd, "percent")) || 10));
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (!s) return;
    s.affiliateEnabled = str(fd, "enabled") === "on";
    s.affiliatePercent = percent;
  });
  revalidatePath("/dashboard/affiliates");
  redirect("/dashboard/affiliates?saved=1");
}

/** Seller adds a marketer to their own program. */
export async function addAffiliateAction(fd: FormData) {
  const seller = await requireSeller();
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const percent = Math.min(50, Math.max(1, Number(str(fd, "percent")) || seller.affiliatePercent));
  if (!name || !email || password.length < 6) redirect("/dashboard/affiliates?error=fields");
  const db = await readDB();
  const taken =
    db.affiliates.some((a) => a.email === email) || db.sellers.some((s) => s.email === email);
  if (taken) redirect("/dashboard/affiliates?error=exists");
  await updateDB((d) => {
    d.affiliates.unshift({
      id: uid("aff"),
      name,
      email,
      passwordHash: hashPassword(password),
      code: affiliateCode(name, d),
      sellerId: seller.id,
      percent,
      status: "active",
      sales: 0,
      earnings: 0,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/dashboard/affiliates");
  redirect("/dashboard/affiliates?saved=1");
}

export async function toggleAffiliateAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    const a = d.affiliates.find(
      (x) => x.id === id && (x.sellerId === seller.id || seller.role === "admin"),
    );
    if (a) a.status = a.status === "active" ? "paused" : "active";
  });
  revalidatePath("/dashboard/affiliates");
  revalidatePath("/admin/affiliates");
}

export async function deleteAffiliateAction(fd: FormData) {
  const seller = await requireSeller();
  const id = str(fd, "id");
  await updateDB((d) => {
    d.affiliates = d.affiliates.filter(
      (x) => !(x.id === id && (x.sellerId === seller.id || seller.role === "admin")),
    );
  });
  revalidatePath("/dashboard/affiliates");
  revalidatePath("/admin/affiliates");
}

export async function changePasswordAction(fd: FormData) {
  const seller = await requireSeller();
  const current = str(fd, "currentPassword");
  const next = str(fd, "newPassword");
  const confirm = str(fd, "confirmPassword");
  if (!verifyPassword(current, seller.passwordHash)) redirect("/admin/settings?error=current");
  if (next.length < 8) redirect("/admin/settings?error=short");
  if (next !== confirm) redirect("/admin/settings?error=match");
  await updateDB((d) => {
    const s = d.sellers.find((x) => x.id === seller.id);
    if (s) s.passwordHash = hashPassword(next);
  });
  redirect("/admin/settings?saved=password");
}

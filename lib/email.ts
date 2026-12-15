import { money } from "./format";
import type { Order, Product, Seller } from "./types";

const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.EMAIL_FROM ?? "Riggilha <onboarding@resend.dev>";

export function emailEnabled(): boolean {
  return Boolean(KEY);
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Send the short code that proves the seller owns this email address. */
export async function sendVerificationEmail(email: string, code: string): Promise<boolean> {
  if (!KEY) {
    console.info(`[email] skipped verification code: RESEND_API_KEY is not set`);
    return false;
  }
  const html = `<!doctype html>
<html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>رمز التفعيل</title></head>
<body style="margin:0;padding:24px;background:#0b1120;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#e2e8f0">
<div style="max-width:520px;margin:0 auto;background:#111a2e;border:1px solid #1f2b45;border-radius:20px;padding:28px">
  <p style="margin:0 0 6px;font-size:13px;color:#26d0a3;font-weight:700">Riggilha</p>
  <h1 style="margin:0 0 10px;font-size:20px;color:#ffffff">رمز تفعيل بريدك</h1>
  <p style="margin:0 0 18px;font-size:14px;line-height:24px;color:#94a3b8">أدخل هذا الرمز في صفحة التحقق. صالح ١٥ دقيقة.</p>
  <p style="margin:0 0 18px;font-family:monospace;font-size:30px;letter-spacing:8px;font-weight:800;color:#26d0a3">${esc(code)}</p>
  <p style="margin:0;font-size:12px;line-height:22px;color:#64748b">إن لم تطلب هذا الرمز، تجاهل الرسالة.</p>
</div>
</body></html>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [email], subject: "رمز تفعيل بريدك في Riggilha", html }),
    });
    if (!res.ok) {
      console.error("[email] verification error", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] verification failed", err);
    return false;
  }
}

/** Send the buyer the download link, the license key and the invoice links. */
export async function sendOrderEmail(input: {
  order: Order;
  product: Product;
  seller: Seller;
  baseUrl: string;
}): Promise<boolean> {
  const { order, product, seller, baseUrl } = input;
  if (!KEY) {
    console.info(`[email] skipped ${order.number}: RESEND_API_KEY is not set`);
    return false;
  }
  const receiptUrl = `${baseUrl}/receipt/${order.id}`;
  const invoiceUrl = `${baseUrl}/invoice/${order.id}`;
  const downloadUrl = product.fileUrl || `${receiptUrl}`;
  const total = order.amount + order.vat;

  const html = `<!doctype html>
<html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>طلبك ${esc(order.number)}</title></head>
<body style="margin:0;padding:24px;background:#0b1120;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#e2e8f0">
<div style="max-width:560px;margin:0 auto;background:#111a2e;border:1px solid #1f2b45;border-radius:20px;padding:28px">
  <p style="margin:0 0 6px;font-size:13px;color:#26d0a3;font-weight:700">Riggilha</p>
  <h1 style="margin:0 0 8px;font-size:22px;color:#ffffff">شكرًا لك، ${esc(order.buyerName)}</h1>
  <p style="margin:0 0 20px;font-size:14px;line-height:26px;color:#94a3b8">
    تم استلام مبلغ <strong style="color:#ffffff">${esc(money(total, order.currency))}</strong> لطلبك من
    <strong style="color:#ffffff">${esc(seller.name)}</strong>. رابط التحميل ومفتاح الترخيص أدناه.
  </p>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
    <tr><td style="padding:10px 0;color:#94a3b8">المنتج</td><td style="padding:10px 0;color:#ffffff;text-align:left">${esc(product.title)}</td></tr>
    <tr><td style="padding:10px 0;color:#94a3b8;border-top:1px solid #1f2b45">رقم الطلب</td><td style="padding:10px 0;color:#ffffff;text-align:left;border-top:1px solid #1f2b45">${esc(order.number)}</td></tr>
    <tr><td style="padding:10px 0;color:#94a3b8;border-top:1px solid #1f2b45">مفتاح الترخيص</td><td style="padding:10px 0;color:#26d0a3;text-align:left;border-top:1px solid #1f2b45;font-family:monospace">${esc(order.licenseKey)}</td></tr>
  </table>
  <p style="margin:24px 0 12px">
    <a href="${esc(downloadUrl)}" style="display:inline-block;background:#26d0a3;color:#04121a;font-weight:800;text-decoration:none;padding:14px 26px;border-radius:12px">تحميل الملف (${esc(product.fileName)})</a>
  </p>
  <p style="margin:0 0 18px;font-size:13px;line-height:24px;color:#94a3b8">
    <a href="${esc(receiptUrl)}" style="color:#26d0a3">الإيصال</a> ·
    <a href="${esc(invoiceUrl)}" style="color:#26d0a3">الفاتورة الضريبية</a>
  </p>
  <p style="margin:0;font-size:12px;line-height:22px;color:#64748b">
    ${seller.whatsapp ? `للدعم عبر واتساب: ${esc(seller.whatsapp)}<br>` : ""}
    هذا بريد آلي من Riggilha. لا تشارك مفتاح الترخيص مع الآخرين.
  </p>
</div>
</body></html>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to: [order.buyerEmail],
        subject: `طلبك ${order.number} — ${product.title}`,
        html,
      }),
    });
    if (!res.ok) {
      console.error("[email] resend error", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] send failed", err);
    return false;
  }
}

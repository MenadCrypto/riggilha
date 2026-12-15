import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cfEnv } from "./cf";
import type { Seller, SellerVerification } from "./types";

const UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const SMS_KEY = process.env.SENT_API_KEY;
const SMS_PROJECT = process.env.SENT_PROJECT_ID;

export function sixDigits() {
  return String(crypto.randomInt(100000, 1000000));
}

export function codeValid(code: string, expected?: string | null, until?: string | null) {
  if (!expected || !until) return false;
  if (new Date(until).getTime() < Date.now()) return false;
  return code.trim() === expected;
}

export function phoneConfigured() {
  return Boolean(SMS_KEY && SMS_PROJECT);
}

/** Send a short code by SMS through Sent (sent.dm). */
export async function sendSmsCode(phone: string, code: string): Promise<boolean> {
  if (!SMS_KEY || !SMS_PROJECT) {
    console.info("[sms] skipped: SENT_API_KEY is not set");
    return false;
  }
  try {
    const res = await fetch("https://api.sent.dm/v1/sms/send", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${SMS_KEY}` },
      body: JSON.stringify({
        projectId: SMS_PROJECT,
        to: phone,
        message: `Riggilha: رمز تفعيل هاتفك هو ${code}. صالح ١٥ دقيقة.`,
      }),
    });
    if (!res.ok) {
      console.error("[sms] sent error", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[sms] send failed", err);
    return false;
  }
}

/** Keep a clean +213... number. */
export function normalizePhone(input: string) {
  const digits = input.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? digits : `+${digits}`;
}

export function emptyVerification(): SellerVerification {
  return {
    status: "none",
    docType: "national_id",
    docNumber: "",
    country: "الجزائر",
    docFront: null,
    docBack: null,
    selfie: null,
    note: "",
    submittedAt: null,
    reviewedAt: null,
  };
}

export function fullyVerified(seller: Seller) {
  return seller.emailVerified && seller.phoneVerified && seller.verification.status === "approved";
}

function extFor(type: string) {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

/** Store a photo in R2 (Sites) or in .data/uploads (plain Node) and return its public path. */
async function putUpload(name: string, data: Uint8Array, type: string): Promise<string> {
  const files = cfEnv()?.FILES;
  if (files) {
    await files.put(name, data, { httpMetadata: { contentType: type } });
  } else {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    fs.writeFileSync(path.join(UPLOAD_DIR, name), data);
  }
  return `/api/uploads/${name}`;
}

/** Save an uploaded photo under .data/uploads and return its public path. */
export async function saveUpload(file: File, prefix: string): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_BYTES) throw new Error("حجم الصورة أكبر من ٤ ميغابايت.");
  if (!ALLOWED.includes(file.type)) throw new Error("الصورة يجب أن تكون JPG أو PNG أو WebP.");
  const name = `${prefix}_${crypto.randomBytes(8).toString("hex")}.${extFor(file.type)}`;
  return putUpload(name, new Uint8Array(await file.arrayBuffer()), file.type);
}

/** Save a camera data URL (data:image/jpeg;base64,...) as a photo. */
export async function saveDataUrl(dataUrl: string, prefix: string): Promise<string | null> {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s.exec(dataUrl.trim());
  if (!match) return null;
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > MAX_BYTES) throw new Error("حجم الصورة أكبر من ٤ ميغابايت.");
  const name = `${prefix}_${crypto.randomBytes(8).toString("hex")}.${extFor(match[1])}`;
  return putUpload(name, new Uint8Array(buffer), match[1]);
}

/** Read a saved photo back. Returns null when the name is bad or the file is missing. */
export async function readUpload(name: string): Promise<{ body: ReadableStream | Uint8Array; type: string } | null> {
  if (!/^[a-z0-9_]+\.(jpg|png|webp)$/i.test(name)) return null;
  const files = cfEnv()?.FILES;
  if (files) {
    const obj = await files.get(name);
    if (!obj) return null;
    return { body: obj.body, type: obj.httpMetadata?.contentType ?? contentType(name) };
  }
  const full = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(full)) return null;
  return { body: new Uint8Array(fs.readFileSync(full)), type: contentType(name) };
}

export function contentType(name: string) {
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

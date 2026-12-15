import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDB } from "./db";
import type { Affiliate, Seller } from "./types";

const COOKIE = "riggilha_session";
const BUYER_COOKIE = "riggilha_purchases";
const SECRET = process.env.RIGGILHA_SECRET ?? "riggilha-dev-secret-do-not-use-in-production";

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 32).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(test, "hex"));
}

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
}

export async function createSession(sellerId: string) {
  const jar = await cookies();
  jar.set(COOKIE, `${sellerId}.${sign(sellerId)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function currentSeller(): Promise<Seller | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const [id, signature] = raw.split(".");
  if (!id || !signature || sign(id) !== signature) return null;
  return (await readDB()).sellers.find((s) => s.id === id) ?? null;
}

export async function requireSeller(): Promise<Seller> {
  const seller = await currentSeller();
  if (!seller) redirect("/login");
  return seller;
}

export async function requireAdmin(): Promise<Seller> {
  const seller = await currentSeller();
  if (!seller) redirect("/login");
  if (seller.role !== "admin") redirect("/dashboard");
  return seller;
}

export const isAdmin = (seller: Seller | null) => seller?.role === "admin";

export async function currentAffiliate(): Promise<Affiliate | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  const [id, signature] = raw.split(".");
  if (!id || !signature || sign(id) !== signature) return null;
  return (await readDB()).affiliates.find((a) => a.id === id) ?? null;
}

export async function requireAffiliate(): Promise<Affiliate> {
  const affiliate = await currentAffiliate();
  if (!affiliate) redirect("/login");
  return affiliate;
}

export async function rememberPurchase(orderId: string) {
  const jar = await cookies();
  const prev = jar.get(BUYER_COOKIE)?.value?.split(",").filter(Boolean) ?? [];
  const next = Array.from(new Set([...prev, orderId])).slice(-40);
  jar.set(BUYER_COOKIE, next.join(","), { sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
}

export async function purchaseIds(): Promise<string[]> {
  const jar = await cookies();
  return jar.get(BUYER_COOKIE)?.value?.split(",").filter(Boolean) ?? [];
}

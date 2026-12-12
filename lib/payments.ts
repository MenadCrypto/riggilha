import { headers } from "next/headers";
import type { Currency } from "./types";

const SECRET = process.env.TAP_SECRET_KEY;
const API = "https://api.tap.company/v2";

/** Tap supports these currencies for hosted checkout. IQD is not supported yet. */
const SUPPORTED: Currency[] = ["SAR", "AED", "EGP", "KWD", "QAR", "JOD", "MAD"];

export function paymentsEnabled(currency: Currency): boolean {
  return Boolean(SECRET) && SUPPORTED.includes(currency);
}

export function paymentsConfigured(): boolean {
  return Boolean(SECRET);
}

/** Absolute URL of this deployment, from the env var or the request host. */
export async function publicBaseUrl(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (env) return env;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const local = host.startsWith("localhost") || host.startsWith("127.0.0.1") || host.startsWith("10.");
  const proto = h.get("x-forwarded-proto") ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}

type ChargeInput = {
  orderId: string;
  number: string;
  amount: number;
  currency: Currency;
  description: string;
  buyerName: string;
  buyerEmail: string;
};

export async function createTapCharge(
  input: ChargeInput,
): Promise<{ url: string } | { error: string }> {
  if (!SECRET) return { error: "TAP_SECRET_KEY is not set" };
  const base = await publicBaseUrl();
  try {
    const res = await fetch(`${API}/charges`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SECRET}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        amount: input.amount,
        currency: input.currency,
        customer: {
          first_name: input.buyerName.slice(0, 40),
          email: input.buyerEmail,
        },
        source: { id: "src_all" },
        redirect: { url: `${base}/payment/return?order=${input.orderId}` },
        post: { url: `${base}/api/payments/tap/webhook` },
        reference: { transaction: input.orderId, order: input.number },
        description: input.description.slice(0, 120),
      }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as {
      errors?: { description?: string }[];
      transaction?: { url?: string };
    } | null;
    if (!res.ok) {
      return { error: data?.errors?.[0]?.description ?? `Tap returned ${res.status}` };
    }
    const url = data?.transaction?.url;
    if (!url) return { error: "Tap did not return a payment link" };
    return { url };
  } catch {
    return { error: "Tap request failed" };
  }
}

export type TapCharge = {
  id: string;
  status: string;
  orderRef: string | null;
  amount: number | null;
};

/** Ask Tap for the charge state. We trust this call, not the caller, for the payment result. */
export async function retrieveTapCharge(chargeId: string): Promise<TapCharge | null> {
  if (!SECRET) return null;
  try {
    const res = await fetch(`${API}/charges/${encodeURIComponent(chargeId)}`, {
      headers: { Authorization: `Bearer ${SECRET}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: string;
      status?: string;
      reference?: { transaction?: string };
      amount?: number;
    };
    if (!data?.id || !data?.status) return null;
    return {
      id: data.id,
      status: data.status,
      orderRef: data.reference?.transaction ?? null,
      amount: typeof data.amount === "number" ? data.amount : null,
    };
  } catch {
    return null;
  }
}

export function isCaptured(charge: TapCharge | null): boolean {
  return charge?.status === "CAPTURED" || charge?.status === "AUTHORIZED";
}

import { NextResponse } from "next/server";
import { fulfilOrder } from "@/lib/orders";
import { isCaptured, retrieveTapCharge } from "@/lib/payments";

/**
 * Tap Payments webhook. The body is only a hint: we ask Tap for the charge
 * state before we touch the order.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    id?: string;
    reference?: { transaction?: string };
  } | null;

  const chargeId = body?.id;
  const orderRef = body?.reference?.transaction;
  if (!chargeId || !orderRef) {
    return NextResponse.json({ ok: false, error: "missing charge" }, { status: 400 });
  }

  const charge = await retrieveTapCharge(chargeId);
  if (isCaptured(charge) && charge?.orderRef === orderRef) {
    await fulfilOrder(orderRef);
  }
  return NextResponse.json({ ok: true });
}

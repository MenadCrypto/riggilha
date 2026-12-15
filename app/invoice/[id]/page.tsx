import { notFound } from "next/navigation";
import QRCode from "qrcode";
import PrintButton from "@/components/print-button";
import { readDB } from "@/lib/db";
import { dateTime, methodLabel, money } from "@/lib/format";
import { zatcaQrPayload } from "@/lib/zatca";

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await readDB();
  const order = db.orders.find((o) => o.id === id);
  if (!order) notFound();
  const product = db.products.find((p) => p.id === order.productId)!;
  const seller = db.sellers.find((s) => s.id === order.sellerId)!;
  const total = order.amount + order.vat;

  const qr = seller.vatEnabled
    ? await QRCode.toString(
        zatcaQrPayload({
          sellerName: seller.name,
          vatNumber: seller.vatNumber,
          timestamp: order.createdAt,
          total: total.toFixed(2),
          vat: order.vat.toFixed(2),
        }),
        { type: "svg", margin: 1, width: 180, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" } },
      )
    : null;

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="no-print mb-4 flex justify-between text-xs">
        <a href={`/receipt/${order.id}`} className="text-slate-400 hover:text-mint">← رجوع</a>
        <PrintButton />
      </div>

      <div className="rounded-3xl bg-white p-8 text-slate-900 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0a3d33] font-black text-white">ز</span>
              <div>
                <p className="text-lg font-black leading-tight">{seller.name}</p>
                <p className="text-[11px] text-slate-500">متجر على منصة Riggilha · riggilha.example/store/{seller.handle}</p>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-[11px] leading-5 text-slate-500">{seller.bio}</p>
          </div>
          <div className="text-left">
            <p className="text-sm font-black">فاتورة ضريبية مبسطة</p>
            <p className="text-[11px] text-slate-500">Tax Invoice</p>
            <p className="mt-2 text-xs">{order.number}</p>
            <p className="text-[11px] text-slate-500">{dateTime(order.createdAt)}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="text-[10px] text-slate-500">الرقم الضريبي للبائع</p>
            <p className="font-bold">{seller.vatNumber || "غير مسجّل في ضريبة القيمة المضافة"}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500">المشتري</p>
            <p className="font-bold">{order.buyerName} — {order.buyerEmail}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500">طريقة الدفع</p>
            <p className="font-bold">{methodLabel[order.method]}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500">العملة</p>
            <p className="font-bold">{order.currency}</p>
          </div>
        </div>

        <table className="mt-6 w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] text-slate-500">
              <th className="pb-2 text-right">الوصف</th>
              <th className="pb-2 text-center">الكمية</th>
              <th className="pb-2 text-left">المبلغ قبل الضريبة</th>
              <th className="pb-2 text-left">الضريبة</th>
              <th className="pb-2 text-left">الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-3">
                <p className="font-bold">{product.title}</p>
                <p className="text-[10px] text-slate-500">منتج رقمي — ترخيص {order.licenseKey}</p>
              </td>
              <td className="py-3 text-center">١</td>
              <td className="py-3 text-left">{money(order.amount, order.currency)}</td>
              <td className="py-3 text-left">{money(order.vat, order.currency)}</td>
              <td className="py-3 text-left font-bold">{money(total, order.currency)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div className="flex items-center gap-3">
            {qr ? (
              <div className="rounded-lg border border-slate-200 bg-white p-1" dangerouslySetInnerHTML={{ __html: qr }} />
            ) : (
              <div className="grid h-24 w-24 place-items-center rounded-lg border border-dashed border-slate-300 text-center text-[9px] text-slate-400">
                لا يوجد رمز QR — البائع غير مسجّل في الضريبة
              </div>
            )}
            <p className="max-w-[170px] text-[9px] leading-4 text-slate-500">
              امسح الرمز للتحقق من الفاتورة وفق متطلبات هيئة الزكاة والضريبة والجمارك (المرحلة الأولى).
            </p>
          </div>
          <div className="min-w-[180px] space-y-1 text-xs">
            <div className="flex justify-between text-slate-500"><span>المجموع قبل الضريبة</span><span>{money(order.amount, order.currency)}</span></div>
            <div className="flex justify-between text-slate-500"><span>ضريبة القيمة المضافة ١٥٪</span><span>{money(order.vat, order.currency)}</span></div>
            {order.discountCode && <div className="flex justify-between text-slate-500"><span>كود خصم</span><span>{order.discountCode}</span></div>}
            <div className="flex justify-between border-t border-slate-300 pt-2 text-sm font-black"><span>الإجمالي المستحق</span><span>{money(total, order.currency)}</span></div>
          </div>
        </div>

        <p className="mt-6 border-t border-slate-100 pt-3 text-center text-[10px] text-slate-400">
          منتج رقمي غير قابل للإرجاع بعد التحميل. هذه الفاتورة صادرة إلكترونيًا من منصة Riggilha.
        </p>
      </div>
    </div>
  );
}

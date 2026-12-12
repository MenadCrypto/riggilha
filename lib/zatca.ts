/**
 * رمز QR متوافق مع المرحلة الأولى من الفاتورة الإلكترونية (هيئة الزكاة والضريبة والجمارك).
 * يرمّز ٥ حقول TLV ثم يحوّلها إلى Base64.
 */
function tlv(tag: number, value: string) {
  const bytes = Buffer.from(value, "utf8");
  const header = Buffer.from([tag, bytes.length]);
  return Buffer.concat([header, bytes]);
}

export function zatcaQrPayload(opts: {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  total: string;
  vat: string;
}) {
  const payload = Buffer.concat([
    tlv(1, opts.sellerName),
    tlv(2, opts.vatNumber),
    tlv(3, opts.timestamp),
    tlv(4, opts.total),
    tlv(5, opts.vat),
  ]);
  return payload.toString("base64");
}

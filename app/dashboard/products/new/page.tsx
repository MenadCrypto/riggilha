import Link from "next/link";
import ProductForm from "@/components/product-form";
import { createProductAction } from "@/lib/actions";
import { requireSeller } from "@/lib/auth";

export default async function NewProduct() {
  await requireSeller();
  return (
    <div>
      <Link href="/dashboard/products" className="text-xs text-slate-400 hover:text-mint">← المنتجات</Link>
      <h1 className="mt-3 text-2xl font-black text-white">منتج جديد</h1>
      <p className="muted mt-1">املأ البيانات. يمكنك حفظه كمسودة ثم النشر لاحقًا.</p>
      <div className="mt-6">
        <ProductForm action={createProductAction} submitLabel="إضافة المنتج" />
      </div>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/product-form";
import { updateProductAction } from "@/lib/actions";
import { requireSeller } from "@/lib/auth";
import { readDB } from "@/lib/db";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const seller = await requireSeller();
  const { id } = await params;
  const product = (await readDB()).products.find((p) => p.id === id && p.sellerId === seller.id);
  if (!product) notFound();

  return (
    <div>
      <Link href="/dashboard/products" className="text-xs text-slate-400 hover:text-mint">← المنتجات</Link>
      <h1 className="mt-3 text-2xl font-black text-white">تعديل المنتج</h1>
      <p className="muted mt-1">{product.title}</p>
      <div className="mt-6">
        <ProductForm action={updateProductAction} product={product} submitLabel="حفظ التغييرات" />
      </div>
    </div>
  );
}

import Link from "next/link";
import { money, num } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Badge } from "./ui";

export default function ProductCard({ product, store }: { product: Product; store?: string }) {
  return (
    <Link
      href={`/p/${product.slug}`}
      className="group card overflow-hidden transition hover:-translate-y-1 hover:border-mint/40 hover:shadow-glow"
    >
      <div className={`relative h-36 bg-gradient-to-br ${product.gradient} grid place-items-center`}>
        <span className="text-5xl drop-shadow">{product.emoji}</span>
        {product.compareAt && (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-2 py-0.5 text-[11px] font-black text-ink">
            خصم {Math.round((1 - product.price / product.compareAt) * 100)}%
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <Badge tone="slate">{product.category}</Badge>
          {product.rating > 0 && (
            <span className="text-[11px] font-bold text-gold">
              ★ {product.rating.toFixed(1)} <span className="text-slate-500">({num(product.reviewCount)})</span>
            </span>
          )}
        </div>
        <h3 className="line-clamp-1 font-bold text-white group-hover:text-mint">{product.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-400">{product.summary}</p>
        <div className="mt-4 flex items-end justify-between gap-2">
          <div className="leading-tight">
            <span className="block text-lg font-black text-white">{money(product.price, product.currency)}</span>
            {product.compareAt && (
              <span className="block text-[11px] text-slate-500 line-through">{money(product.compareAt, product.currency)}</span>
            )}
          </div>
          <span className="shrink-0 text-[11px] text-slate-500">{store ?? `${num(product.sales)} عملية بيع`}</span>
        </div>
      </div>
    </Link>
  );
}

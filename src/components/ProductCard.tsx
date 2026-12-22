"use client";

import type { Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import { AddButton, Badges, Price, ProductImage, Stars, WishButton, cn } from "./ui";

export function ProductCard({ product, dense = false }: { product: Product; dense?: boolean }) {
  const { setQuickView } = useStore();
  return (
    <article
      className={cn(
        "group relative flex flex-col border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-26px_rgba(20,27,52,.45)]",
        dense ? "rounded-[22px] p-2" : "rounded-[28px] p-3",
      )}
    >
      <div className={cn("relative overflow-hidden bg-warm", dense ? "rounded-2xl" : "rounded-[20px]")}>
        <button type="button" onClick={() => setQuickView(product.id)} aria-label={`View details for ${product.name}`} className="block aspect-square w-full">
          <ProductImage product={product} className="h-full w-full transition duration-500 group-hover:scale-[1.04]" />
        </button>
        <div className="pointer-events-none absolute top-2.5 left-2.5">
          <Badges product={product} />
        </div>
        <WishButton product={product} className={cn("absolute", dense ? "top-1.5 right-1.5" : "top-2.5 right-2.5")} />
      </div>

      <div className={cn("flex flex-1 flex-col", dense ? "px-1.5 pt-2.5 pb-1.5" : "px-2 pt-4 pb-2")}>
        <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{product.brand}</p>
        <h3 className={cn("mt-1 font-display leading-snug font-semibold", dense ? "line-clamp-2 min-h-[2.6em] text-sm" : "line-clamp-2 min-h-[2.75em] text-[17px]")}>
          <button type="button" onClick={() => setQuickView(product.id)} className="text-left transition hover:text-electric">
            {product.name}
          </button>
        </h3>
        <div className="mt-1.5">
          <Stars rating={product.rating} reviews={dense ? undefined : product.reviews} />
        </div>
        <div className={cn("mt-auto", dense ? "pt-2" : "pt-3.5")}>
          <Price product={product} />
        </div>
        <AddButton product={product} compact={dense} label={dense ? "Add" : "Add to Cart"} className={dense ? "mt-2.5" : "mt-3.5"} />
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  BellRing,
  Camera,
  Check,
  Coffee,
  Gamepad2,
  Headphones,
  Heart,
  Keyboard,
  Laptop,
  Lightbulb,
  Minus,
  Monitor,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  Tv,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { FREE_DELIVERY_FROM, discountPct, formatJD, roomsForProduct, type Category, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Stops the page scrolling behind an overlay without shifting the layout. Returns the unlock function. */
export function lockScroll(): () => void {
  const { body, documentElement } = document;
  const gap = window.innerWidth - documentElement.clientWidth;
  const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
  body.style.overflow = "hidden";
  if (gap > 0) body.style.paddingRight = `${gap}px`;
  return () => {
    body.style.overflow = previous.overflow;
    body.style.paddingRight = previous.paddingRight;
  };
}

export function Logo({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  const size = small ? 26 : 30;
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M4.5 13.6 16 4l11.5 9.6V26a2 2 0 0 1-2 2h-19a2 2 0 0 1-2-2V13.6Z"
          stroke={light ? "#fff" : "#141B34"}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M16 28v-5.2M16 17.4v-3.9h4.6" stroke={light ? "#8E9BFF" : "#485BFF"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16" cy="20.1" r="2.7" stroke={light ? "#8E9BFF" : "#485BFF"} strokeWidth="2.2" />
        <circle cx="22.5" cy="13.5" r="1.8" fill={light ? "#8E9BFF" : "#485BFF"} />
      </svg>
      <span className={cn("font-display font-bold tracking-[-0.02em]", small ? "text-[17px]" : "text-[20px]", light ? "text-white" : "text-navy")}>
        TECH<span className={light ? "text-[#8E9BFF]" : "text-electric"}>VERSE</span>
      </span>
    </span>
  );
}

const CATEGORY_ICON: Record<Category, LucideIcon> = {
  Laptops: Laptop,
  Monitors: Monitor,
  Accessories: Keyboard,
  Lighting: Lightbulb,
  Audio: Headphones,
  "TV & Cinema": Tv,
  Gaming: Gamepad2,
  Kitchen: Coffee,
  "Smart Home": Wifi,
  Cameras: Camera,
};

/** Product photo with a branded fallback if the file ever fails to load. */
export function ProductImage({ product, className }: { product: Product; className?: string }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    const Icon = CATEGORY_ICON[product.category];
    return (
      <span role="img" aria-label={product.name} className={cn("flex flex-col items-center justify-center gap-1.5 bg-lavender text-electric", className)}>
        <Icon className="h-1/3 w-1/3" strokeWidth={1.5} />
        <span className="font-display text-[11px] font-semibold tracking-wider text-navy uppercase">{product.brand}</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={product.image} alt={product.name} loading="lazy" draggable={false} onError={() => setFailed(true)} className={cn("object-cover", className)} />
  );
}

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
      <span className="flex" role="img" aria-label={`Rated ${rating} out of 5`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className={cn("h-3.5 w-3.5", i < Math.round(rating) ? "fill-coral text-coral" : "fill-line text-line")} />
        ))}
      </span>
      <span className="font-medium text-navy">{rating.toFixed(1)}</span>
      {reviews !== undefined && <span>({reviews.toLocaleString("en-US")})</span>}
    </span>
  );
}

export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={cn("font-display font-bold tracking-tight", large ? "text-[28px]" : "text-lg")}>{formatJD(product.price)}</span>
      {product.oldPrice && (
        <span className="text-sm text-muted line-through">
          <span className="sr-only">Was </span>
          {formatJD(product.oldPrice)}
        </span>
      )}
    </span>
  );
}

export function Badges({ product }: { product: Product }) {
  const pct = discountPct(product);
  return (
    <span className="flex flex-wrap gap-1.5">
      {pct > 0 && <span className="rounded-full bg-coral px-2.5 py-1 font-display text-xs font-bold text-navy">-{pct}%</span>}
      {product.tags.includes("new") && <span className="rounded-full bg-mint px-2.5 py-1 font-display text-xs font-semibold text-navy">New</span>}
      {!product.inStock && <span className="rounded-full bg-navy px-2.5 py-1 font-display text-xs font-semibold text-white">Out of stock</span>}
    </span>
  );
}

export function QtyStepper({ value, onChange, min = 1, max = 20, small = false }: { value: number; onChange: (v: number) => void; min?: number; max?: number; small?: boolean }) {
  const size = small ? "h-9 w-9" : "h-10 w-10";
  const btn = "grid place-items-center rounded-full transition hover:bg-lavender disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white" role="group" aria-label="Quantity">
      <button type="button" aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} className={cn(btn, size)}>
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-7 text-center font-display text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={cn(btn, size)}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function WishButton({ product, className }: { product: Product; className?: string }) {
  const { wishlist, toggleWish } = useStore();
  const on = wishlist.includes(product.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      onClick={() => toggleWish(product.id)}
      className={cn("grid h-10 w-10 place-items-center rounded-full bg-white text-navy shadow-[0_2px_10px_rgba(20,27,52,.12)] transition hover:scale-110 active:scale-95", className)}
    >
      <Heart className={cn("h-[18px] w-[18px] transition", on && "fill-coral text-coral")} />
    </button>
  );
}

/** Add to Cart button that turns into a quantity control once the product is in the cart. */
export function AddButton({ product, className, label = "Add to Cart", compact = false }: { product: Product; className?: string; label?: string; compact?: boolean }) {
  const { cart, add, setQty, toast } = useStore();
  const qty = cart[product.id] ?? 0;
  const shape = compact ? "h-10 px-3 text-sm" : "h-11 px-5";

  if (!product.inStock) {
    return (
      <button type="button" onClick={() => toast(`We'll let you know when ${product.name} is back`)} className={cn("btn btn-ghost w-full", shape, className)}>
        <BellRing className="h-4 w-4" /> Notify Me
      </button>
    );
  }
  if (qty > 0) {
    const step = "grid h-9 w-9 place-items-center rounded-full transition hover:bg-white/15";
    return (
      <div className={cn("flex w-full items-center justify-between rounded-full bg-navy px-1 text-white", compact ? "h-10" : "h-11", className)}>
        <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => setQty(product.id, qty - 1)} className={step}>
          <Minus className="h-4 w-4" />
        </button>
        <span className="font-display text-sm font-semibold tabular-nums" aria-live="polite">
          {qty} in cart
        </span>
        <button type="button" aria-label={`Add one more ${product.name}`} disabled={qty >= 20} onClick={() => setQty(product.id, qty + 1)} className={cn(step, "disabled:opacity-40")}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => add(product.id)} className={cn("btn btn-dark w-full", shape, className)}>
      <ShoppingBag className="h-4 w-4" /> {label}
    </button>
  );
}

export function Toaster({ className }: { className?: string }) {
  const { toasts } = useStore();
  return (
    <div aria-live="polite" className={cn("pointer-events-none z-[95] flex flex-col items-center gap-2", className)}>
      {toasts.map((t) => (
        <div key={t.id} className="flex max-w-[340px] animate-pop items-center gap-2 rounded-full bg-navy py-2.5 pr-4 pl-3 text-sm font-medium text-white shadow-xl">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint text-navy">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          <span className="truncate">{t.text}</span>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-lavender text-electric">
        <Icon className="h-7 w-7" strokeWidth={1.6} />
      </span>
      <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
      <p className="mt-1.5 max-w-[280px] text-sm leading-relaxed text-muted">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function CartLineRow({ product, qty }: { product: Product; qty: number }) {
  const { setQty, remove, colors, setQuickView } = useStore();
  return (
    <li className="flex gap-3.5 py-4">
      <button type="button" onClick={() => setQuickView(product.id)} aria-label={`View ${product.name}`} className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-2xl bg-warm">
        <ProductImage product={product} className="h-full w-full" />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-[15px] leading-snug font-semibold">{product.name}</p>
          <button type="button" onClick={() => remove(product.id)} aria-label={`Remove ${product.name} from cart`} className="-mt-1.5 -mr-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-warm hover:text-navy">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-muted">{colors[product.id] ?? product.colors[0]?.name}</p>
        <div className="mt-2 flex items-center justify-between">
          <QtyStepper small value={qty} onChange={(q) => setQty(product.id, q)} />
          <span className="font-display font-semibold">{formatJD(product.price * qty)}</span>
        </div>
      </div>
    </li>
  );
}

export function CartSummary() {
  const { subtotal, delivery, total } = useStore();
  const missing = FREE_DELIVERY_FROM - subtotal;
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="font-medium">{formatJD(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">Delivery</dt>
        <dd className="font-medium">{delivery === 0 ? "Free" : formatJD(delivery)}</dd>
      </div>
      {delivery > 0 && <p className="text-xs text-muted">Add {formatJD(missing)} more for free delivery.</p>}
      <div className="flex items-baseline justify-between border-t border-line pt-3">
        <dt className="font-display text-base font-semibold">Total</dt>
        <dd className="font-display text-2xl font-bold tracking-tight">{formatJD(total)}</dd>
      </div>
    </dl>
  );
}

/** Full product details: used by the desktop modal and the mobile bottom sheet. */
export function ProductDetail({
  product,
  onAdded,
  alts,
  onSwap,
  dense = false,
  roomBase = "/room",
  onNavigate,
}: {
  product: Product;
  onAdded?: () => void;
  alts?: Product[];
  onSwap?: (id: string) => void;
  dense?: boolean;
  roomBase?: string;
  onNavigate?: () => void;
}) {
  const { add, colors, setColor, toast } = useStore();
  const [qty, setQty] = useState(1);
  const color = colors[product.id] ?? product.colors[0]?.name;
  const rooms = roomsForProduct(product.id);

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
        {product.brand} · {product.category}
      </p>
      <h2 className={cn("mt-1.5 font-display leading-tight font-bold tracking-tight", dense ? "text-[22px]" : "text-[30px]")}>{product.name}</h2>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Stars rating={product.rating} reviews={product.reviews} />
        <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", product.inStock ? "text-[#0B7A53]" : "text-muted")}>
          <span className={cn("h-1.5 w-1.5 rounded-full", product.inStock ? "bg-[#0B7A53]" : "bg-muted")} />
          {product.inStock ? "In stock" : "Out of stock"}
        </span>
      </div>
      <p className="mt-3.5 text-[15px] leading-relaxed text-muted">{product.blurb}</p>
      <ul className="mt-3.5 flex flex-wrap gap-2">
        {product.specs.map((s) => (
          <li key={s} className="rounded-full border border-line bg-warm px-3 py-1.5 text-xs font-medium">
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-5">
        <p className="text-sm font-medium">
          Colour: <span className="text-muted">{color}</span>
        </p>
        <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Available colours">
          {product.colors.map((c) => (
            <button
              key={c.name}
              type="button"
              role="radio"
              aria-checked={c.name === color}
              aria-label={c.name}
              onClick={() => setColor(product.id, c.name)}
              className={cn("grid h-10 w-10 place-items-center rounded-full border-2 transition", c.name === color ? "border-electric" : "border-transparent hover:border-navy/20")}
            >
              <span className="h-7 w-7 rounded-full border border-navy/15" style={{ background: c.hex }} />
            </button>
          ))}
        </div>
      </div>

      {alts && alts.length > 0 && onSwap && (
        <div className="mt-5 rounded-2xl bg-warm p-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <ArrowLeftRight className="h-4 w-4 text-electric" /> Swap for an alternative
          </p>
          <ul className="mt-2 space-y-2">
            {alts.map((alt) => (
              <li key={alt.id}>
                <button type="button" onClick={() => onSwap(alt.id)} className="flex w-full items-center gap-3 rounded-xl bg-white p-2 text-left transition hover:ring-2 hover:ring-electric/40">
                  <ProductImage product={alt} className="h-11 w-11 shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{alt.name}</span>
                    <span className="text-xs text-muted">{alt.inStock ? formatJD(alt.price) : `${formatJD(alt.price)} · Out of stock`}</span>
                  </span>
                  <span className="pr-1 font-display text-xs font-semibold text-electric">Use</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-4">
        <Price product={product} large />
        {product.inStock && <QtyStepper value={qty} onChange={setQty} />}
      </div>
      {product.inStock ? (
        <button
          type="button"
          className="btn btn-primary mt-4 w-full"
          onClick={() => {
            add(product.id, qty);
            onAdded?.();
          }}
        >
          <ShoppingBag className="h-[18px] w-[18px]" /> Add to Cart · {formatJD(product.price * qty)}
        </button>
      ) : (
        <button type="button" className="btn btn-ghost mt-4 w-full" onClick={() => toast(`We'll let you know when ${product.name} is back`)}>
          <BellRing className="h-[18px] w-[18px]" /> Notify Me When Available
        </button>
      )}

      {rooms.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          Found in
          {rooms.map((r) => (
            <Link key={r.slug} href={`${roomBase}/${r.slug}`} onClick={onNavigate} className="inline-flex items-center gap-1 font-medium text-navy underline decoration-navy/25 underline-offset-4 hover:text-electric hover:decoration-electric">
              {r.name} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Heart, Search, ShoppingBag, X } from "lucide-react";
import { TRENDING_IDS, findProduct, formatJD, getProduct, searchProducts, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import { CheckoutForm } from "../CheckoutForm";
import { AddButton, Badges, CartLineRow, CartSummary, EmptyState, ProductDetail, ProductImage, WishButton } from "../ui";

export function Overlays() {
  const { panel, setPanel, quickView, setQuickView } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (quickView) setQuickView(null);
      else if (panel) setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, quickView, setPanel, setQuickView]);

  const product = quickView ? findProduct(quickView) : undefined;
  return (
    <>
      {panel === "cart" && <CartDrawer />}
      {panel === "wishlist" && <WishlistDrawer />}
      {panel === "search" && <SearchOverlay />}
      {panel === "checkout" && <CheckoutModal />}
      {product && <ProductModal product={product} />}
    </>
  );
}

function Backdrop({ onClose }: { onClose: () => void }) {
  return <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="fixed inset-0 animate-fade cursor-default bg-navy/45" />;
}

function CloseButton({ onClose, className = "" }: { onClose: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClose} aria-label="Close" className={`icon-btn ${className}`}>
      <X className="h-5 w-5" />
    </button>
  );
}

function Drawer({ title, count, children, footer }: { title: string; count: number; children: ReactNode; footer?: ReactNode }) {
  const { setPanel } = useStore();
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={title}>
      <Backdrop onClose={() => setPanel(null)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[440px] animate-drawer flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-line py-4 pr-4 pl-6">
          <h2 className="font-display text-xl font-bold">
            {title} <span className="ml-1 text-base font-medium text-muted">({count})</span>
          </h2>
          <CloseButton onClose={() => setPanel(null)} />
        </header>
        <div className="flex-1 overflow-y-auto px-6">{children}</div>
        {footer && <footer className="border-t border-line p-6">{footer}</footer>}
      </aside>
    </div>
  );
}

function CartDrawer() {
  const { lines, cartCount, setPanel, clearCart } = useStore();
  return (
    <Drawer
      title="Your Cart"
      count={cartCount}
      footer={
        lines.length > 0 && (
          <>
            <CartSummary />
            <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => setPanel("checkout")}>
              Checkout
            </button>
            <button type="button" className="mt-3 w-full text-center text-sm font-medium text-muted underline underline-offset-4 hover:text-navy" onClick={clearCart}>
              Clear cart
            </button>
          </>
        )
      }
    >
      {lines.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Explore a room and tap a + on any device to start building your setup.">
          <button type="button" className="btn btn-dark" onClick={() => setPanel(null)}>
            Keep Exploring
          </button>
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {lines.map((l) => (
            <CartLineRow key={l.product.id} product={l.product} qty={l.qty} />
          ))}
        </ul>
      )}
    </Drawer>
  );
}

function WishlistDrawer() {
  const { wishlist, setPanel, setQuickView } = useStore();
  const items = wishlist.flatMap((id) => findProduct(id) ?? []);
  return (
    <Drawer title="Wishlist" count={items.length}>
      {items.length === 0 ? (
        <EmptyState icon={Heart} title="Nothing saved yet" text="Tap the heart on any product to keep it here for later.">
          <button type="button" className="btn btn-dark" onClick={() => setPanel(null)}>
            Browse Products
          </button>
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((p) => (
            <li key={p.id} className="flex gap-3.5 py-4">
              <button type="button" onClick={() => setQuickView(p.id)} aria-label={`View ${p.name}`} className="h-[84px] w-[84px] shrink-0 overflow-hidden rounded-2xl bg-warm">
                <ProductImage product={p} className="h-full w-full" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display text-[15px] leading-snug font-semibold">{p.name}</p>
                  <WishButton product={p} className="-mt-1.5 -mr-1.5 shrink-0 shadow-none" />
                </div>
                <p className="mt-0.5 font-display font-semibold">{formatJD(p.price)}</p>
                <AddButton product={p} compact className="mt-2 max-w-[190px]" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}

function SearchOverlay() {
  const { setPanel, setQuickView } = useStore();
  const [q, setQ] = useState("");
  const results = searchProducts(q);
  const list: Product[] = q.trim() ? results : TRENDING_IDS.slice(0, 6).map(getProduct);

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Search products">
      <Backdrop onClose={() => setPanel(null)} />
      <div className="relative animate-fade rounded-b-[32px] bg-white shadow-2xl">
        <div className="mx-auto w-full max-w-3xl px-5 pt-6 pb-7">
          <div className="flex items-center gap-2">
            <label className="flex h-14 flex-1 items-center gap-3 rounded-full border border-line bg-warm px-5 transition focus-within:border-electric focus-within:shadow-[0_0_0_3px_rgba(72,91,255,.2)]">
              <Search className="h-5 w-5 shrink-0 text-muted" />
              <span className="sr-only">Search products</span>
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, brands or categories" className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted" />
            </label>
            <CloseButton onClose={() => setPanel(null)} />
          </div>

          {!q.trim() && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted">Popular:</span>
              {["Headphones", "Laptop", "Monitor", "Gaming", "Coffee", "Speaker"].map((s) => (
                <button key={s} type="button" onClick={() => setQ(s)} className="h-9 rounded-full border border-line px-3.5 text-sm font-medium transition hover:border-navy">
                  {s}
                </button>
              ))}
            </div>
          )}

          <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-muted uppercase" aria-live="polite">
            {q.trim() ? `${results.length} ${results.length === 1 ? "result" : "results"} for “${q.trim()}”` : "Trending now"}
          </p>
          {q.trim() && results.length === 0 ? (
            <p className="mt-3 text-[15px] text-muted">No products match that search. Try a brand such as Sony, or a category such as Lighting.</p>
          ) : (
            <ul className="mt-3 grid max-h-[52vh] gap-2 overflow-y-auto sm:grid-cols-2">
              {list.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setPanel(null);
                      setQuickView(p.id);
                    }}
                    className="flex w-full items-center gap-3.5 rounded-2xl p-2 text-left transition hover:bg-warm"
                  >
                    <ProductImage product={p} className="h-14 w-14 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[15px] font-semibold">{p.name}</span>
                      <span className="text-sm text-muted">
                        {p.category} · {formatJD(p.price)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductModal({ product }: { product: Product }) {
  const { setQuickView } = useStore();
  const close = () => setQuickView(null);
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto" role="dialog" aria-modal="true" aria-label={product.name}>
      <Backdrop onClose={close} />
      <div className="pointer-events-none relative flex min-h-full items-center justify-center p-4 sm:p-8">
        <div className="pointer-events-auto relative grid w-full max-w-[960px] animate-pop gap-5 rounded-[32px] bg-white p-4 shadow-2xl md:grid-cols-2 md:gap-9 md:p-5">
          <div className="relative self-start overflow-hidden rounded-[24px] bg-warm">
            <ProductImage product={product} className="aspect-square w-full" />
            <div className="absolute top-4 left-4">
              <Badges product={product} />
            </div>
            <WishButton product={product} className="absolute right-4 bottom-4 h-11 w-11" />
          </div>
          <div className="px-2 pb-3 md:py-6 md:pr-12 md:pl-0">
            <ProductDetail key={product.id} product={product} onAdded={close} onNavigate={close} />
          </div>
          <CloseButton onClose={close} className="absolute top-3 right-3 bg-white/90" />
        </div>
      </div>
    </div>
  );
}

function CheckoutModal() {
  const { setPanel } = useStore();
  const close = () => setPanel(null);
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Checkout">
      <Backdrop onClose={close} />
      <div className="pointer-events-none relative flex min-h-full items-center justify-center p-4">
        <div className="pointer-events-auto relative w-full max-w-[480px] animate-pop rounded-[32px] bg-white p-6 shadow-2xl sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight">Checkout</h2>
            <CloseButton onClose={close} className="-mr-2" />
          </div>
          <CheckoutForm onClose={close} />
        </div>
      </div>
    </div>
  );
}

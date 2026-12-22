"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Bell, BookmarkCheck, ChevronRight, Heart, Monitor, Package, Search, ShoppingBag, Sparkles, Tag, Truck, User, X } from "lucide-react";
import { FREE_DELIVERY_FROM, ROOMS, TRENDING_IDS, findProduct, formatJD, getProduct, getRoom, roomProductIds, searchProducts } from "@/lib/data";
import { useStore } from "@/lib/store";
import { CheckoutForm } from "../CheckoutForm";
import { HouseExplorer } from "../HouseExplorer";
import { ProductCard } from "../ProductCard";
import { AddButton, CartLineRow, CartSummary, EmptyState, Logo, ProductImage, WishButton } from "../ui";
import { PhoneFrame } from "./PhoneFrame";
import { BACK_KEY, BottomNav, MobileProductSheet, Sheet, type Tab } from "./parts";

const title = "font-display text-[26px] leading-tight font-bold tracking-tight";

export function MobileApp({ tab }: { tab: Tab }) {
  const { panel, setPanel, setQuickView } = useStore();
  const [bell, setBell] = useState(false);

  useEffect(() => {
    setPanel(null);
    setQuickView(null);
  }, [setPanel, setQuickView]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(BACK_KEY, tab === "home" ? "/mobile" : `/mobile?tab=${tab}`);
    } catch {
      /* the back button falls back to the home screen */
    }
  }, [tab]);

  return (
    <PhoneFrame>
      <main key={tab} className="no-scrollbar min-h-0 flex-1 animate-fade overflow-y-auto">
        {tab === "home" && <HomeTab onBell={() => setBell(true)} />}
        {tab === "explore" && <ExploreTab />}
        {tab === "wishlist" && <WishlistTab />}
        {tab === "cart" && <CartTab />}
        {tab === "profile" && <ProfileTab />}
      </main>
      <BottomNav tab={tab} />

      <MobileProductSheet />
      {bell && <Notifications onClose={() => setBell(false)} />}
      {panel === "checkout" && (
        <Sheet title="Checkout" onClose={() => setPanel(null)}>
          <div className="px-5">
            <h2 className={`${title} mb-4`}>Checkout</h2>
            <CheckoutForm onClose={() => setPanel(null)} />
          </div>
        </Sheet>
      )}
    </PhoneFrame>
  );
}

function HomeTab({ onBell }: { onBell: () => void }) {
  const { setQuickView } = useStore();
  const [q, setQ] = useState("");
  const results = searchProducts(q);

  return (
    <div className="px-5 pt-2 pb-6 max-sm:pt-4">
      <header className="flex items-center justify-between">
        <Logo small />
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onBell} aria-label="Notifications, 3 new" className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-white transition active:scale-95">
            <Bell className="h-5 w-5" strokeWidth={1.8} />
            <span className="absolute top-2.5 right-3 h-2 w-2 rounded-full bg-coral ring-2 ring-white" />
          </button>
          <Link href="/mobile?tab=profile" aria-label="Your profile" className="grid h-11 w-11 place-items-center rounded-full bg-lavender text-electric transition active:scale-95">
            <User className="h-5 w-5" strokeWidth={2} />
          </Link>
        </div>
      </header>

      <label className="mt-4 flex h-[52px] items-center gap-3 rounded-full border border-line bg-white px-5 transition focus-within:border-electric focus-within:shadow-[0_0_0_3px_rgba(72,91,255,.2)]">
        <Search className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.8} />
        <span className="sr-only">Search products</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search devices and brands" className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="-mr-2 grid h-9 w-9 place-items-center rounded-full text-muted">
            <X className="h-4 w-4" />
          </button>
        )}
      </label>

      {q.trim() ? (
        <section className="mt-5" aria-live="polite">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
          {results.length === 0 ? (
            <p className="mt-3 text-[15px] leading-relaxed text-muted">Nothing matches “{q.trim()}”. Try a brand such as Sony, or a category such as Lighting.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {results.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setQuickView(p.id)} className="flex w-full items-center gap-3.5 py-3 text-left">
                    <ProductImage product={p} className="h-14 w-14 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[15px] font-semibold">{p.name}</span>
                      <span className="text-sm text-muted">
                        {p.category} · {formatJD(p.price)}
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
          <section className="mt-4 rounded-[28px] border border-line bg-white p-4 pb-5">
            <p className="eyebrow text-[11px]">Explore your home</p>
            <h1 className="mt-1.5 font-display text-[32px] leading-[1.02] font-bold tracking-[-0.03em]">
              Discover <span className="text-electric">Your Tech</span>
            </h1>
            <div className="-mx-2 mt-1">
              <HouseExplorer variant="mobile" basePath="/mobile/room" />
            </div>
            <Link href="/mobile?tab=explore" className="btn btn-primary mt-4 w-full">
              Explore the House <ArrowRight className="h-[18px] w-[18px]" />
            </Link>
          </section>

          <section className="mt-7">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-bold tracking-tight">Shop by Room</h2>
              <Link href="/mobile?tab=explore" className="py-1 text-sm font-medium text-electric">
                See all
              </Link>
            </div>
            <ul className="no-scrollbar -mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-1">
              {ROOMS.map((r) => (
                <li key={r.slug} className="shrink-0 snap-start">
                  <Link href={`/mobile/room/${r.slug}`} className="block w-[152px] rounded-[24px] p-3.5 transition active:scale-[.97]" style={{ background: r.tint }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.image} alt="" loading="lazy" className="h-[96px] w-full object-contain mix-blend-multiply" />
                    <p className="mt-2 font-display text-[15px] leading-tight font-semibold">{r.name}</p>
                    <p className="mt-0.5 text-xs text-navy/75">{roomProductIds(r).length} products</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-7">
            <h2 className="font-display text-xl font-bold tracking-tight">Trending Now</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {TRENDING_IDS.slice(0, 6).map((id) => (
                <ProductCard key={id} product={getProduct(id)} dense />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function ExploreTab() {
  return (
    <div className="px-5 pt-3 pb-6 max-sm:pt-5">
      <p className="eyebrow text-[11px]">Room-based shopping</p>
      <h1 className={`${title} mt-1`}>Explore the House</h1>
      <div className="mt-3 rounded-[28px] border border-line bg-white px-2 pt-2 pb-4">
        <HouseExplorer variant="mobile" basePath="/mobile/room" />
      </div>
      <h2 className="mt-6 font-display text-xl font-bold tracking-tight">All rooms</h2>
      <ul className="mt-3 space-y-2.5">
        {ROOMS.map((r) => (
          <li key={r.slug}>
            <Link href={`/mobile/room/${r.slug}`} className="flex items-center gap-3.5 rounded-[22px] border border-line bg-white p-2 pr-4 transition active:scale-[.98]">
              <span className="grid h-[68px] w-[84px] shrink-0 place-items-center rounded-2xl p-1.5" style={{ background: r.tint }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.image} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-muted">{r.index}</span>
                <span className="block font-display text-[17px] leading-tight font-semibold">{r.name}</span>
                <span className="text-[13px] text-muted">
                  {roomProductIds(r).length} products · {r.tagline}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WishlistTab() {
  const { wishlist, setQuickView } = useStore();
  const items = wishlist.flatMap((id) => findProduct(id) ?? []);
  return (
    <div className="px-5 pt-3 pb-6 max-sm:pt-5">
      <h1 className={title}>
        Wishlist <span className="text-lg font-medium text-muted">({items.length})</span>
      </h1>
      {items.length === 0 ? (
        <EmptyState icon={Heart} title="Nothing saved yet" text="Tap the heart on any product to keep it here for later.">
          <Link href="/mobile" className="btn btn-dark">
            Browse Products
          </Link>
        </EmptyState>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((p) => (
            <li key={p.id} className="flex gap-3 rounded-[22px] border border-line bg-white p-2.5">
              <button type="button" onClick={() => setQuickView(p.id)} aria-label={`View ${p.name}`} className="h-[92px] w-[92px] shrink-0 overflow-hidden rounded-2xl bg-warm">
                <ProductImage product={p} className="h-full w-full" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-1">
                  <p className="line-clamp-2 font-display text-[15px] leading-snug font-semibold">{p.name}</p>
                  <WishButton product={p} className="-mt-1 -mr-1 shrink-0 shadow-none" />
                </div>
                <p className="font-display font-bold">{formatJD(p.price)}</p>
                <AddButton product={p} compact label="Add to Cart" className="mt-1.5" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CartTab() {
  const { lines, cartCount, setPanel, clearCart } = useStore();
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex-1 px-5 pt-3 max-sm:pt-5">
        <div className="flex items-baseline justify-between">
          <h1 className={title}>
            Your Cart <span className="text-lg font-medium text-muted">({cartCount})</span>
          </h1>
          {lines.length > 0 && (
            <button type="button" onClick={clearCart} className="py-2 text-sm font-medium text-muted underline underline-offset-4">
              Clear
            </button>
          )}
        </div>
        {lines.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Explore a room and tap a + on any device to start building your setup.">
            <Link href="/mobile?tab=explore" className="btn btn-dark">
              Explore the House
            </Link>
          </EmptyState>
        ) : (
          <>
            <ul className="mt-1 divide-y divide-line">
              {lines.map((l) => (
                <CartLineRow key={l.product.id} product={l.product} qty={l.qty} />
              ))}
            </ul>
            <div className="mt-2 mb-4 rounded-[22px] border border-line bg-white p-4">
              <CartSummary />
            </div>
          </>
        )}
      </div>
      {lines.length > 0 && (
        <div className="sticky bottom-0 border-t border-line bg-warm/95 px-5 py-3 backdrop-blur">
          <button type="button" onClick={() => setPanel("checkout")} className="btn btn-primary w-full">
            Checkout <ArrowRight className="h-[18px] w-[18px]" />
          </button>
        </div>
      )}
    </div>
  );
}

function ProfileTab() {
  const { savedRooms, orders, wishlist } = useStore();
  const saved = Object.keys(savedRooms).flatMap((slug) => getRoom(slug) ?? []);
  const stats = [
    [orders.length, "Orders"],
    [saved.length, "Saved rooms"],
    [wishlist.length, "Wishlist"],
  ] as const;
  const row = "flex min-h-[52px] items-center gap-3 px-4 text-[15px] font-medium";

  return (
    <div className="px-5 pt-3 pb-6 max-sm:pt-5">
      <h1 className={title}>Profile</h1>
      <div className="mt-4 flex items-center gap-4 rounded-[24px] bg-navy p-4 text-white">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/10">
          <User className="h-6 w-6" strokeWidth={1.8} />
        </span>
        <div>
          <p className="font-display text-lg font-bold">Guest shopper</p>
          <p className="text-sm text-white/75">Everything is saved on this device.</p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-3">
        {stats.map(([value, label]) => (
          <div key={label} className="rounded-[20px] border border-line bg-white p-3 text-center">
            <dd className="font-display text-2xl font-bold">{value}</dd>
            <dt className="text-xs text-muted">{label}</dt>
          </div>
        ))}
      </dl>

      <h2 className="mt-6 font-display text-lg font-bold">Saved rooms</h2>
      {saved.length === 0 ? (
        <p className="mt-2 rounded-[20px] border border-dashed border-navy/20 p-4 text-sm leading-relaxed text-muted">No saved rooms yet. Rooms you save on the desktop site appear here.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white">
          {saved.map((r) => (
            <li key={r.slug}>
              <Link href={`/mobile/room/${r.slug}`} className={row}>
                <BookmarkCheck className="h-5 w-5 text-electric" strokeWidth={1.8} />
                <span className="flex-1">{r.name}</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-6 font-display text-lg font-bold">Recent orders</h2>
      {orders.length === 0 ? (
        <p className="mt-2 rounded-[20px] border border-dashed border-navy/20 p-4 text-sm leading-relaxed text-muted">Orders you place will be listed here.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white">
          {orders.map((o) => (
            <li key={o.number} className={row}>
              <Package className="h-5 w-5 text-electric" strokeWidth={1.8} />
              <span className="flex-1">
                {o.number}
                <span className="block text-xs font-normal text-muted">
                  {new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · {o.items} {o.items === 1 ? "item" : "items"}
                </span>
              </span>
              <span className="font-display font-semibold">{formatJD(o.total)}</span>
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-[20px] border border-line bg-white">
        <li>
          <Link href="/" className={row}>
            <Monitor className="h-5 w-5 text-muted" strokeWidth={1.8} />
            <span className="flex-1">Open the desktop website</span>
            <ChevronRight className="h-4 w-4 text-muted" />
          </Link>
        </li>
        <li>
          <Link href="/about" className={row}>
            <Truck className="h-5 w-5 text-muted" strokeWidth={1.8} />
            <span className="flex-1">Delivery, returns and warranty</span>
            <ChevronRight className="h-4 w-4 text-muted" />
          </Link>
        </li>
      </ul>
    </div>
  );
}

function Notifications({ onClose }: { onClose: () => void }) {
  const { setQuickView } = useStore();
  const sony = getProduct("sony-wh1000xm5");
  const mac = getProduct("macbook-air-m3");
  const notes = [
    { icon: Tag, title: `Price drop: ${sony.name}`, text: `Now ${formatJD(sony.price)}, down from ${formatJD(sony.oldPrice ?? sony.price)}.`, product: sony.id },
    { icon: Sparkles, title: "New in the Home Office", text: `${mac.name} has arrived.`, product: mac.id },
    { icon: Truck, title: `Free delivery over ${formatJD(FREE_DELIVERY_FROM)}`, text: "Next-day delivery inside Amman.", product: null },
  ];
  return (
    <Sheet title="Notifications" onClose={onClose}>
      <div className="px-5">
        <h2 className={title}>Notifications</h2>
        <ul className="mt-3 divide-y divide-line">
          {notes.map((n) => {
            const body = (
              <>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lavender text-electric">
                  <n.icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block font-display text-[15px] leading-snug font-semibold">{n.title}</span>
                  <span className="text-sm text-muted">{n.text}</span>
                </span>
                {n.product && <ChevronRight className="h-4 w-4 shrink-0 text-muted" />}
              </>
            );
            return (
              <li key={n.title}>
                {n.product ? (
                  <button
                    type="button"
                    className="flex w-full items-center gap-3.5 py-3.5"
                    onClick={() => {
                      onClose();
                      setQuickView(n.product);
                    }}
                  >
                    {body}
                  </button>
                ) : (
                  <div className="flex items-center gap-3.5 py-3.5">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Sheet>
  );
}

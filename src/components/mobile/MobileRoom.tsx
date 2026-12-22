"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BellRing, Check, ChevronDown, Heart, Plus, ShoppingBag } from "lucide-react";
import { CATEGORIES, ROOMS, defaultSetup, formatJD, getProduct, getRoom, roomProductIds, type Room } from "@/lib/data";
import { useStore, type Setup } from "@/lib/store";
import { RoomScene } from "../RoomScene";
import { ProductImage, QtyStepper, Stars, cn } from "../ui";
import { PhoneFrame } from "./PhoneFrame";
import { BACK_KEY, HomeIndicator, MobileProductSheet, Sheet } from "./parts";

export function MobileRoom({ slug }: { slug: string }) {
  const room = getRoom(slug) as Room;
  const router = useRouter();
  const { ready, savedRooms, cart, cartCount, subtotal, wishlist, add, setQty, quickView, setQuickView, setPanel, toast } = useStore();
  const [setup, setSetup] = useState<Setup>(() => defaultSetup(room));
  const [category, setCategory] = useState("All");
  const [sheetSlot, setSheetSlot] = useState<string | null>(null);
  const [roomsOpen, setRoomsOpen] = useState(false);
  const restored = useRef(false);

  useEffect(() => {
    setPanel(null);
    setQuickView(null);
  }, [setPanel, setQuickView]);

  useEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const saved = savedRooms[slug];
    if (!saved) return;
    setSetup((current) => {
      const next = { ...current };
      for (const s of room.slots) if (saved[s.id] && s.options.includes(saved[s.id])) next[s.id] = saved[s.id];
      return next;
    });
  }, [ready, savedRooms, slug, room]);

  const rows = room.slots.map((slot) => ({ slot, product: getProduct(setup[slot.id]) }));
  const chips = ["All", ...CATEGORIES.filter((c) => rows.some((r) => r.product.category === c))];
  const activeCategory = chips.includes(category) ? category : "All";
  const visible = rows.filter((r) => activeCategory === "All" || r.product.category === activeCategory);

  const openSlot = (slotId: string) => {
    setSheetSlot(slotId);
    setQuickView(setup[slotId]);
  };
  const back = () => {
    let to = "/mobile";
    try {
      to = window.sessionStorage.getItem(BACK_KEY) ?? to;
    } catch {
      /* fall back to the home screen */
    }
    router.push(to);
  };

  const slot = room.slots.find((s) => s.id === sheetSlot);
  const sheetAlts = slot && quickView === setup[slot.id] ? slot.options.filter((id) => id !== quickView).map(getProduct) : undefined;
  const badge = "absolute top-0.5 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-coral px-1 font-display text-[10px] font-bold text-navy";

  return (
    <PhoneFrame>
      <header className="grid shrink-0 grid-cols-[92px_1fr_92px] items-center px-3 pt-1 pb-2 max-sm:pt-3">
        <button type="button" onClick={back} aria-label="Back" className="icon-btn border border-line bg-white">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => setRoomsOpen(true)} aria-haspopup="dialog" aria-label={`${room.name}. Switch room`} className="mx-auto flex h-11 items-center gap-1 rounded-full px-3 transition active:bg-lavender">
          <h1 className="font-display text-[19px] font-bold tracking-tight">{room.name}</h1>
          <ChevronDown className="h-4 w-4 text-muted" />
        </button>
        <div className="flex justify-end">
          <Link href="/mobile?tab=wishlist" aria-label={`Wishlist, ${wishlist.length} items`} className="icon-btn">
            <Heart className="h-5 w-5" strokeWidth={1.8} />
            {wishlist.length > 0 && <span className={badge}>{wishlist.length}</span>}
          </Link>
          <Link href="/mobile?tab=cart" aria-label={`Cart, ${cartCount} items`} className="icon-btn">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
            {cartCount > 0 && <span className={badge}>{cartCount}</span>}
          </Link>
        </div>
      </header>

      <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-4">
        <div className="mx-4 overflow-hidden rounded-[28px] border border-line bg-white">
          <RoomScene room={room} setup={setup} activeSlot={quickView ? sheetSlot : null} onSelect={openSlot} compact />
        </div>
        <p className="mt-2 px-5 text-center text-xs text-muted">Tap a + to see a device. Zoom in for a closer look.</p>

        <div role="tablist" aria-label="Product categories" className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
          {chips.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={activeCategory === c}
              onClick={() => setCategory(c)}
              className={cn("h-10 shrink-0 rounded-full border px-4 font-display text-sm font-semibold transition", activeCategory === c ? "border-navy bg-navy text-white" : "border-line bg-white text-navy")}
            >
              {c}
            </button>
          ))}
        </div>

        <ul className="mt-3 space-y-2.5 px-4">
          {visible.map(({ slot: s, product }) => {
            const inCart = cart[product.id] ?? 0;
            return (
              <li key={s.id} className="flex gap-3 rounded-[22px] border border-line bg-white p-2.5">
                <button type="button" onClick={() => openSlot(s.id)} aria-label={`View ${product.name}`} className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-2xl bg-warm">
                  <ProductImage product={product} className="h-full w-full" />
                </button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <button type="button" onClick={() => openSlot(s.id)} className="text-left">
                    <span className="block text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">{s.label}</span>
                    <span className="line-clamp-1 font-display text-[15px] leading-snug font-semibold">{product.name}</span>
                  </button>
                  <Stars rating={product.rating} />
                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <span className="font-display text-[17px] font-bold tracking-tight">{formatJD(product.price)}</span>
                    {!product.inStock ? (
                      <button type="button" onClick={() => toast(`We'll let you know when ${product.name} is back`)} className="flex h-9 items-center gap-1.5 rounded-full border border-navy/15 px-3 font-display text-[13px] font-semibold">
                        <BellRing className="h-3.5 w-3.5" /> Notify
                      </button>
                    ) : inCart > 0 ? (
                      <QtyStepper small min={0} value={inCart} onChange={(v) => setQty(product.id, v)} />
                    ) : (
                      <button type="button" onClick={() => add(product.id)} aria-label={`Add ${product.name} to cart`} className="flex h-9 items-center gap-1 rounded-full bg-navy pr-4 pl-3 font-display text-[13px] font-semibold text-white transition active:scale-95">
                        <Plus className="h-4 w-4" /> Add
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      <div className="shrink-0 border-t border-line bg-white px-5 pt-3 pb-[max(env(safe-area-inset-bottom),12px)] sm:pb-2">
        <div className="flex items-center justify-between gap-4">
          <div aria-live="polite">
            <p className="text-xs text-muted">
              Total · {cartCount} {cartCount === 1 ? "item" : "items"} selected
            </p>
            <p className="font-display text-[26px] leading-tight font-bold tracking-tight">{formatJD(subtotal)}</p>
          </div>
          <Link href="/mobile?tab=cart" className="btn btn-primary px-6">
            View Cart <ArrowRight className="h-[18px] w-[18px]" />
          </Link>
        </div>
        <HomeIndicator />
      </div>

      <MobileProductSheet
        alts={sheetAlts}
        onClose={() => setSheetSlot(null)}
        onSwap={(id) => {
          if (!slot) return;
          setSetup((cur) => ({ ...cur, [slot.id]: id }));
          setQuickView(id);
          toast(`${slot.label} swapped`);
        }}
      />

      {roomsOpen && (
        <Sheet title="Switch room" onClose={() => setRoomsOpen(false)}>
          <div className="px-5">
            <h2 className="font-display text-[22px] font-bold tracking-tight">Switch room</h2>
            <ul className="mt-3 space-y-2">
              {ROOMS.map((r) => {
                const on = r.slug === slug;
                return (
                  <li key={r.slug}>
                    <Link href={`/mobile/room/${r.slug}`} aria-current={on ? "page" : undefined} className={cn("flex items-center gap-3.5 rounded-[20px] border p-2 pr-4 transition active:scale-[.98]", on ? "border-electric bg-lavender/40" : "border-line")}>
                      <span className="grid h-14 w-[68px] shrink-0 place-items-center rounded-[14px] p-1" style={{ background: r.tint }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.image} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-base leading-tight font-semibold">{r.name}</span>
                        <span className="text-[13px] text-muted">{roomProductIds(r).length} products</span>
                      </span>
                      {on && (
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-electric text-white">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </Sheet>
      )}
    </PhoneFrame>
  );
}

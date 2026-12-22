"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, BellRing, Bookmark, BookmarkCheck, Check, MousePointerClick, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { PRODUCTS, ROOMS, defaultSetup, formatJD, getProduct, getRoom, roomProductIds, type Room } from "@/lib/data";
import { useStore, type Setup } from "@/lib/store";
import { ProductCard } from "../ProductCard";
import { RoomScene } from "../RoomScene";
import { ProductImage, QtyStepper, cn } from "../ui";

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field h-10 px-3">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export function RoomShop({ slug }: { slug: string }) {
  const room = getRoom(slug) as Room;
  const { ready, savedRooms, saveRoom, add, toast, setQuickView, setPanel } = useStore();

  const allProducts = useMemo(() => roomProductIds(room).map(getProduct), [room]);
  const floor = Math.min(...allProducts.map((p) => p.price));
  const ceil = Math.max(...allProducts.map((p) => p.price));

  const [setup, setSetup] = useState<Setup>(() => defaultSetup(room));
  const [qty, setQty] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string[]>(() => room.slots.map((s) => s.id));
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [hoverSlot, setHoverSlot] = useState<string | null>(null);
  const [swapOpen, setSwapOpen] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState(ceil);
  const [brand, setBrand] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [stock, setStock] = useState("all");
  const cards = useRef<Record<string, HTMLLIElement | null>>({});
  const restored = useRef(false);

  // Restore a previously saved version of this room once local storage has loaded.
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
  const visible = rows
    .filter(({ product: p }) => p.price <= maxPrice && (brand === "all" || p.brand === brand) && (category === "all" || p.category === category) && (stock === "all" || p.inStock))
    .sort((a, b) => (sort === "asc" ? a.product.price - b.product.price : sort === "desc" ? b.product.price - a.product.price : 0));
  const filtersOn = maxPrice < ceil || brand !== "all" || category !== "all" || stock !== "all" || sort !== "featured";
  const resetFilters = () => {
    setMaxPrice(ceil);
    setBrand("all");
    setCategory("all");
    setStock("all");
    setSort("featured");
  };

  const chosen = rows.filter((r) => selected.includes(r.slot.id) && r.product.inStock);
  const total = chosen.reduce((sum, r) => sum + r.product.price * (qty[r.slot.id] ?? 1), 0);
  const saved = savedRooms[slug];
  const isSaved = !!saved && room.slots.every((s) => saved[s.id] === setup[s.id]);

  const pickSlot = (id: string) => {
    setActiveSlot(id);
    if (!visible.some((v) => v.slot.id === id)) resetFilters();
    window.setTimeout(() => cards.current[id]?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 90);
  };

  const others = PRODUCTS.filter((p) => !allProducts.includes(p) && p.inStock && (p.tags.includes("bestseller") || p.tags.includes("new"))).slice(0, 4);
  const brands = [...new Set(allProducts.map((p) => p.brand))].sort();
  const categories = [...new Set(allProducts.map((p) => p.category))];

  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="shell pt-6 pb-7">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <li>
                <Link href="/" className="transition hover:text-electric">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#rooms" className="transition hover:text-electric">
                  Shop by Room
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-navy">
                {room.name}
              </li>
            </ol>
          </nav>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <p className="eyebrow">
                Room {room.index} · {room.tagline}
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(2.25rem,4.2vw,3.75rem)] leading-none font-bold tracking-[-0.035em]">Explore Your {room.name}</h1>
            </div>
            <p className="max-w-md text-[17px] leading-relaxed text-muted">{room.description}</p>
          </div>

          <nav aria-label="Switch room" className="no-scrollbar -mx-5 mt-7 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 xl:mx-0 xl:px-0">
            {ROOMS.map((r) => {
              const on = r.slug === slug;
              return (
                <Link
                  key={r.slug}
                  href={`/room/${r.slug}`}
                  aria-current={on ? "page" : undefined}
                  className={cn("flex shrink-0 items-center gap-3 rounded-[20px] border p-1.5 pr-5 transition", on ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-navy")}
                >
                  <span className="grid h-12 w-14 place-items-center overflow-hidden rounded-[14px]" style={{ background: r.tint }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.image} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                  </span>
                  <span>
                    <span className="block font-display text-[15px] leading-tight font-semibold">{r.name}</span>
                    <span className={cn("text-xs", on ? "text-white/75" : "text-muted")}>{roomProductIds(r).length} products</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      <div className="shell grid gap-8 py-8 lg:grid-cols-[3fr_2fr]">
        {/* Left: interactive room */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[32px] border border-line bg-white">
            <RoomScene room={room} setup={setup} activeSlot={activeSlot ?? hoverSlot} onSelect={pickSlot} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5 text-sm text-muted">
              <span className="flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-electric" /> Click a + to find that device in the list. Zoom in for a closer look.
              </span>
              <span className="font-medium text-navy">{room.slots.length} devices in this room</span>
            </div>
          </div>
        </div>

        {/* Right: shop this room */}
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[32px] leading-none font-bold tracking-tight">Shop This Room</h2>
              <p className="mt-2 text-sm text-muted">
                {allProducts.length} products available · {room.slots.length} in this setup
              </p>
            </div>
            {filtersOn && (
              <button type="button" onClick={resetFilters} className="text-sm font-medium text-electric underline underline-offset-4 hover:text-navy">
                Reset filters
              </button>
            )}
          </div>

          <div className="mt-5 rounded-[24px] border border-line bg-white p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <SlidersHorizontal className="h-4 w-4 text-electric" /> Filter and sort
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Select label="Brand" value={brand} onChange={setBrand} options={[["all", "All brands"], ...brands.map((b): [string, string] => [b, b])]} />
              <Select label="Product category" value={category} onChange={setCategory} options={[["all", "All categories"], ...categories.map((c): [string, string] => [c, c])]} />
              <Select label="Sort by price" value={sort} onChange={setSort} options={[["featured", "Featured"], ["asc", "Low to high"], ["desc", "High to low"]]} />
              <Select label="Availability" value={stock} onChange={setStock} options={[["all", "Show all"], ["in", "In stock only"]]} />
            </div>
            <div className="mt-4">
              <div className="flex items-baseline justify-between text-xs">
                <label htmlFor="price-range" className="font-medium text-muted">
                  Price range
                </label>
                <span className="font-display text-sm font-semibold">
                  {formatJD(floor)} – {formatJD(maxPrice)}
                </span>
              </div>
              <input id="price-range" type="range" min={floor} max={ceil} step={1} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="mt-2 w-full accent-electric" />
            </div>
          </div>

          <p className="mt-5 text-sm text-muted" aria-live="polite">
            Showing {visible.length} of {rows.length} devices. Use Swap to replace a device with an alternative.
          </p>

          {visible.length === 0 ? (
            <div className="mt-3 rounded-[24px] border border-dashed border-navy/20 p-8 text-center">
              <p className="font-display text-lg font-semibold">No devices match these filters</p>
              <p className="mt-1 text-sm text-muted">Widen the price range or clear the filters to see the full room.</p>
              <button type="button" onClick={resetFilters} className="btn btn-dark btn-sm mt-4">
                Reset Filters
              </button>
            </div>
          ) : (
            <ul className="mt-3 space-y-3">
              {visible.map(({ slot, product }) => {
                const on = (activeSlot ?? hoverSlot) === slot.id;
                const q = qty[slot.id] ?? 1;
                const isSel = selected.includes(slot.id) && product.inStock;
                const alts = slot.options.filter((id) => id !== product.id).map(getProduct);
                return (
                  <li
                    key={slot.id}
                    ref={(el) => {
                      cards.current[slot.id] = el;
                    }}
                    onMouseEnter={() => setHoverSlot(slot.id)}
                    onMouseLeave={() => setHoverSlot(null)}
                    className={cn("scroll-mt-28 scroll-mb-52 rounded-[24px] border bg-white p-3 transition duration-200", on ? "border-electric shadow-[0_0_0_4px_rgba(72,91,255,.14)]" : "border-line")}
                  >
                    <div className="flex gap-3">
                      <label className="mt-0.5 flex h-7 w-6 shrink-0 cursor-pointer items-start justify-center pt-1">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={isSel}
                          disabled={!product.inStock}
                          onChange={() => setSelected((s) => (s.includes(slot.id) ? s.filter((x) => x !== slot.id) : [...s, slot.id]))}
                        />
                        <span className="grid h-[22px] w-[22px] place-items-center rounded-md border-2 border-navy/25 text-transparent transition peer-checked:border-electric peer-checked:bg-electric peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-electric peer-disabled:opacity-40">
                          <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                        </span>
                        <span className="sr-only">Include {product.name} in the selection</span>
                      </label>
                      <button type="button" onClick={() => setQuickView(product.id)} aria-label={`View details for ${product.name}`} className="h-[84px] w-[84px] shrink-0 overflow-hidden rounded-2xl bg-warm">
                        <ProductImage product={product} className="h-full w-full transition duration-300 hover:scale-105" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{slot.label}</p>
                        <p className="mt-0.5 font-display text-base leading-snug font-semibold">{product.name}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                          {product.brand}
                          <span aria-hidden="true">·</span>
                          <span className={cn("font-medium", product.inStock ? "text-[#0B7A53]" : "text-navy")}>{product.inStock ? "In stock" : "Out of stock"}</span>
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-display text-lg leading-tight font-bold tracking-tight">{formatJD(product.price)}</p>
                        {product.oldPrice && <p className="text-xs text-muted line-through">{formatJD(product.oldPrice)}</p>}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 pl-9">
                      {product.inStock && <QtyStepper small value={q} onChange={(v) => setQty((m) => ({ ...m, [slot.id]: v }))} />}
                      {alts.length > 0 && (
                        <button type="button" aria-expanded={swapOpen === slot.id} onClick={() => setSwapOpen(swapOpen === slot.id ? null : slot.id)} className={cn("btn btn-sm px-3.5", swapOpen === slot.id ? "bg-lavender text-navy" : "btn-ghost")}>
                          <ArrowLeftRight className="h-4 w-4" /> Swap
                        </button>
                      )}
                      {product.inStock ? (
                        <button type="button" onClick={() => add(product.id, q)} className="btn btn-dark btn-sm ml-auto">
                          <ShoppingBag className="h-4 w-4" /> Add to Cart
                        </button>
                      ) : (
                        <button type="button" onClick={() => toast(`We'll let you know when ${product.name} is back`)} className="btn btn-ghost btn-sm ml-auto">
                          <BellRing className="h-4 w-4" /> Notify Me
                        </button>
                      )}
                    </div>

                    {swapOpen === slot.id && (
                      <div className="mt-3 ml-9 animate-fade rounded-2xl bg-warm p-2.5">
                        <p className="px-1 text-xs font-medium text-muted">Replace the {slot.label.toLowerCase()} with:</p>
                        <ul className="mt-2 space-y-1.5">
                          {alts.map((alt) => {
                            const diff = alt.price - product.price;
                            return (
                              <li key={alt.id} className="flex items-center gap-3 rounded-xl bg-white p-2">
                                <ProductImage product={alt} className="h-11 w-11 shrink-0 rounded-lg" />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium">{alt.name}</span>
                                  <span className="text-xs text-muted">
                                    {formatJD(alt.price)} · {diff === 0 ? "same price" : diff > 0 ? `${formatJD(diff)} more` : `save ${formatJD(-diff)}`}
                                    {!alt.inStock && " · out of stock"}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  className="btn btn-primary h-9 px-3.5 text-[13px]"
                                  onClick={() => {
                                    setSetup((s) => ({ ...s, [slot.id]: alt.id }));
                                    setSwapOpen(null);
                                    setActiveSlot(slot.id);
                                    toast(`${slot.label} swapped to ${alt.name}`);
                                  }}
                                >
                                  Use This
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Sticky summary */}
          <div className="sticky bottom-4 z-20 mt-5 rounded-[28px] bg-navy p-5 text-white shadow-[0_24px_60px_-18px_rgba(20,27,52,.7)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-white/75">Selected products</p>
                <div className="mt-1.5 flex items-center">
                  {chosen.slice(0, 5).map((r) => (
                    <ProductImage key={r.slot.id} product={r.product} className="-ml-2 h-9 w-9 rounded-full border-2 border-navy first:ml-0" />
                  ))}
                  <span className="ml-2.5 text-sm font-medium">
                    {chosen.length} of {rows.length}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-white/75">Total price</p>
                <p className="font-display text-[30px] leading-tight font-bold tracking-tight" aria-live="polite">
                  {formatJD(total)}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={chosen.length === 0}
                className="btn flex-1 bg-electric px-5 text-white hover:bg-white hover:text-navy"
                onClick={() => {
                  chosen.forEach((r) => add(r.product.id, qty[r.slot.id] ?? 1, true));
                  toast(`${chosen.length} ${chosen.length === 1 ? "item" : "items"} added to cart`);
                  setPanel("cart");
                }}
              >
                <ShoppingBag className="h-[18px] w-[18px]" /> Add Selected Items to Cart
              </button>
              <button
                type="button"
                aria-pressed={isSaved}
                className={cn("btn border px-5", isSaved ? "border-mint bg-mint text-navy" : "border-white/30 text-white hover:border-white")}
                onClick={() => {
                  saveRoom(slug, isSaved ? null : setup);
                  toast(isSaved ? "Room removed from saved rooms" : `${room.name} saved to your account`);
                }}
              >
                {isSaved ? <BookmarkCheck className="h-[18px] w-[18px]" /> : <Bookmark className="h-[18px] w-[18px]" />}
                {isSaved ? "Room Saved" : "Save This Room"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="shell pt-8 pb-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none font-bold tracking-tight">You May Also Like</h2>
          <Link href="/products" className="font-display text-sm font-semibold underline decoration-navy/25 underline-offset-[6px] hover:text-electric">
            All products
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {others.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}

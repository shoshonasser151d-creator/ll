"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, RotateCcw, ShieldCheck, Sparkles, Truck, X } from "lucide-react";
import { PRODUCTS, ROOMS, TRENDING_IDS, formatJD, getProduct, roomProductIds, type Product, type Tag } from "@/lib/data";
import { useStore } from "@/lib/store";
import { HouseExplorer } from "../HouseExplorer";
import { ProductCard } from "../ProductCard";
import { ProductImage, cn, lockScroll } from "../ui";

const h2 = "font-display text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.04] font-bold tracking-[-0.03em]";

export function Hero() {
  const stats = [
    [String(ROOMS.length), "rooms to explore"],
    [String(PRODUCTS.length), "smart devices"],
    ["2 yr", "warranty on everything"],
  ];
  return (
    <section className="overflow-hidden bg-white">
      <div className="shell grid items-center gap-10 pt-10 pb-14 lg:grid-cols-12 lg:gap-6 lg:pt-12 lg:pb-16">
        <div className="animate-rise lg:col-span-5">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-electric" /> Welcome to TECHVERSE
          </p>
          <h1 className="mt-6 font-display text-[clamp(2.75rem,5.4vw,5rem)] leading-[0.98] font-bold tracking-[-0.04em]">
            Explore <br className="max-sm:hidden" />
            Your Home. <br />
            Discover <br className="max-sm:hidden" />
            <span className="text-electric">Your Tech.</span>
          </h1>
          <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-muted">From your morning coffee to your midnight gaming sessions, discover smarter technology for every corner of your home.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/room/home-office" className="btn btn-primary h-14 px-7 text-base">
              Explore the House <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/products" className="btn btn-ghost h-14 px-7 text-base">
              Shop All Products
            </Link>
          </div>
          <dl className="mt-10 flex divide-x divide-line border-t border-line pt-6">
            {stats.map(([value, label]) => (
              <div key={label} className="px-5 first:pl-0">
                <dd className="font-display text-2xl font-bold tracking-tight">{value}</dd>
                <dt className="mt-0.5 text-sm text-muted">{label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <HouseExplorer />
        </div>
      </div>
    </section>
  );
}

const BENTO: Record<string, { span: string; row: boolean }> = {
  "living-room": { span: "lg:col-span-5 lg:row-span-2", row: false },
  "home-office": { span: "lg:col-span-4", row: true },
  "gaming-room": { span: "lg:col-span-3 lg:row-span-2", row: false },
  kitchen: { span: "lg:col-span-4", row: true },
  bedroom: { span: "lg:col-span-4", row: true },
  outdoor: { span: "lg:col-span-8", row: true },
};

export function ShopByRoom() {
  return (
    <section id="rooms" className="shell py-16 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Shop by Room</p>
          <h2 className={cn(h2, "mt-3 max-w-[16ch]")}>Every Room, A Smarter Experience.</h2>
        </div>
        <p className="max-w-sm text-[17px] leading-relaxed text-muted">Step inside any room to see the devices in place, compare alternatives and build a setup that fits your space.</p>
      </div>

      <div className="mt-10 grid auto-rows-[220px] grid-cols-1 gap-5 sm:grid-cols-2 lg:auto-rows-[232px] lg:grid-cols-12">
        {ROOMS.map((room) => {
          const { span, row } = BENTO[room.slug];
          const count = roomProductIds(room).length;
          return (
            <Link
              key={room.slug}
              href={`/room/${room.slug}`}
              style={{ background: room.tint }}
              className={cn("group relative flex overflow-hidden rounded-[32px] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(20,27,52,.5)]", span, row ? "flex-row" : "flex-row lg:flex-col")}
            >
              <div className={cn("relative z-10 flex shrink-0 flex-col justify-between p-6", row ? "w-[46%]" : "w-[46%] lg:w-full lg:flex-row lg:items-start lg:pb-0")}>
                <div>
                  <p className="font-display text-sm font-semibold text-navy/65">{room.index}</p>
                  <h3 className="mt-1 font-display text-[26px] leading-tight font-bold tracking-tight">{room.name}</h3>
                  <p className="mt-1 text-sm text-navy/75">{count} products</p>
                </div>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-navy transition duration-300 group-hover:bg-navy group-hover:text-white">
                  <ArrowUpRight className="h-5 w-5 transition duration-300 group-hover:rotate-45" />
                </span>
              </div>
              <div className={cn("relative min-h-0 min-w-0 flex-1", row ? "py-3 pr-3" : "py-3 pr-3 lg:px-4 lg:pt-0 lg:pb-4")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={room.image} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply transition duration-500 group-hover:scale-[1.05]" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const TABS: { key: "all" | Tag; label: string }[] = [
  { key: "all", label: "All Products" },
  { key: "bestseller", label: "Best Sellers" },
  { key: "new", label: "New Arrivals" },
  { key: "sale", label: "On Sale" },
];

export function Trending() {
  const [tab, setTab] = useState<"all" | Tag>("all");
  const items = TRENDING_IDS.map(getProduct).filter((p) => tab === "all" || p.tags.includes(tab));
  return (
    <section className="border-y border-line bg-white py-16 lg:py-20">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Trending Technology</p>
            <h2 className={cn(h2, "mt-3")}>Tech Everyone Loves.</h2>
          </div>
          <div role="tablist" aria-label="Filter trending products" className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-warm p-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn("h-11 shrink-0 rounded-full px-5 font-display text-sm font-semibold transition", tab === t.key ? "bg-navy text-white" : "text-muted hover:text-navy")}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div key={tab} className="mt-10 grid animate-fade grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link href={tab === "all" ? "/products" : `/products?filter=${tab}`} className="btn btn-ghost">
            View all {tab === "all" ? "products" : TABS.find((t) => t.key === tab)?.label.toLowerCase()} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SmartHomeBanner() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <section className="shell py-16 lg:py-20">
      <div className="relative grid overflow-hidden rounded-[40px] bg-[#111B34] text-white lg:grid-cols-12">
        <div className="relative z-10 p-8 sm:p-12 lg:col-span-6 lg:py-20 lg:pl-16">
          <p className="eyebrow text-[#9AA6FF]">Build Your Smart Home</p>
          <h2 className={cn(h2, "mt-4 max-w-[12ch]")}>Make Every Corner Smarter.</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">Choose your room, set your budget and discover the perfect technology for your lifestyle.</p>
          <button type="button" onClick={() => setOpen(true)} className="btn mt-8 h-14 bg-white px-7 text-base text-navy hover:bg-electric hover:text-white">
            <Sparkles className="h-5 w-5" /> Start Building
          </button>
        </div>
        <div className="relative h-[300px] lg:col-span-6 lg:h-auto lg:min-h-[460px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/banner-home.jpg" alt="Isometric model of a smart home glowing at dusk" loading="lazy" className="absolute inset-0 h-full w-full object-contain object-center lg:object-right" />
        </div>
      </div>
      {open && <Builder onClose={close} />}
    </section>
  );
}

/** Room + budget recommender behind the "Start Building" button. */
function Builder({ onClose }: { onClose: () => void }) {
  const { add, toast, setPanel } = useStore();
  const [slug, setSlug] = useState("home-office");
  const [budget, setBudget] = useState(600);
  const room = ROOMS.find((r) => r.slug === slug) ?? ROOMS[0];

  useEffect(() => {
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Take the most affordable in-stock option for each device, cheapest devices first, until the budget is used.
  const picks = useMemo(() => {
    const cheapest = room.slots
      .map((s) => s.options.map(getProduct).filter((p) => p.inStock).sort((a, b) => a.price - b.price)[0])
      .filter((p): p is Product => !!p)
      .sort((a, b) => a.price - b.price);
    const out: Product[] = [];
    let left = budget;
    for (const p of cheapest) {
      if (p.price <= left && !out.includes(p)) {
        out.push(p);
        left -= p.price;
      }
    }
    return out;
  }, [room, budget]);
  const total = picks.reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Build your smart home">
      <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="fixed inset-0 animate-fade cursor-default bg-navy/45" />
      <div className="pointer-events-none relative flex min-h-full items-center justify-center p-4">
        <div className="pointer-events-auto relative w-full max-w-[560px] animate-pop rounded-[32px] bg-white p-6 text-navy shadow-2xl sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Smart home builder</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight">Your room, your budget.</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="icon-btn -mt-1 -mr-2">
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-6 text-sm font-medium">1. Choose a room</p>
          <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Room">
            {ROOMS.map((r) => (
              <button
                key={r.slug}
                type="button"
                role="radio"
                aria-checked={slug === r.slug}
                onClick={() => setSlug(r.slug)}
                className={cn("h-10 rounded-full border px-4 text-sm font-medium transition", slug === r.slug ? "border-navy bg-navy text-white" : "border-line hover:border-navy")}
              >
                {r.name}
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-baseline justify-between">
            <label htmlFor="builder-budget" className="text-sm font-medium">
              2. Set your budget
            </label>
            <span className="font-display text-xl font-bold tracking-tight">{formatJD(budget)}</span>
          </div>
          <input id="builder-budget" type="range" min={50} max={3000} step={50} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="mt-3 w-full accent-electric" />

          <p className="mt-6 text-sm font-medium" aria-live="polite">
            3. Your {room.name.toLowerCase()} setup: {picks.length} of {room.slots.length} devices fit
          </p>
          {picks.length === 0 ? (
            <p className="mt-2.5 rounded-2xl bg-warm p-4 text-sm text-muted">Nothing in this room fits that budget yet. Try raising it a little.</p>
          ) : (
            <ul className="mt-2.5 max-h-[210px] space-y-1.5 overflow-y-auto rounded-2xl bg-warm p-2">
              {picks.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-xl bg-white p-2">
                  <ProductImage product={p} className="h-11 w-11 shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                  <span className="pr-1.5 font-display text-sm font-semibold">{formatJD(p.price)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={picks.length === 0}
              className="btn btn-primary flex-1"
              onClick={() => {
                picks.forEach((p) => add(p.id, 1, true));
                toast(`${picks.length} ${picks.length === 1 ? "device" : "devices"} added to cart`);
                onClose();
                setPanel("cart");
              }}
            >
              Add Setup to Cart · {formatJD(total)}
            </button>
            <Link href={`/room/${room.slug}`} className="btn btn-ghost">
              Open Room
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const BENEFITS = [
  { icon: Truck, title: "Fast Delivery", text: "Next-day delivery in Amman and two to four days across Jordan. Free on orders over 50 JD." },
  { icon: ShieldCheck, title: "Secure Payments", text: "Pay by cash or card on delivery. Your details are encrypted and never shared." },
  { icon: RotateCcw, title: "Easy Returns", text: "Changed your mind? Return any unopened product within 14 days for a full refund." },
  { icon: BadgeCheck, title: "Product Warranty", text: "Every device is official stock and covered by a two-year TECHVERSE warranty." },
];

export function WhyTechverse() {
  return (
    <section id="about" className="shell pt-4 pb-16 lg:pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Why TECHVERSE</p>
          <h2 className={cn(h2, "mt-3")}>Shopping that feels like home.</h2>
        </div>
        <Link href="/about" className="inline-flex items-center gap-2 font-display font-semibold underline decoration-navy/25 underline-offset-[6px] transition hover:text-electric hover:decoration-electric">
          More about us <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <ul className="mt-10 grid gap-x-8 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b) => (
          <li key={b.title}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-navy/15 bg-white text-electric">
              <b.icon className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <h3 className="mt-5 font-display text-xl font-bold">{b.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{b.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight, Plus, ShoppingBag, X } from "lucide-react";
import { HOUSE_HOTSPOTS, HOUSE_IMAGE, ROOMS, formatJD, getProduct, roomProductIds } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ProductImage, cn } from "./ui";

/**
 * The interactive cutaway house. Rooms highlight on hover (or tap on touch layouts) and link to
 * their shopping page; "+" hotspots preview the device underneath them.
 */
export function HouseExplorer({ variant = "desktop", basePath = "/room" }: { variant?: "desktop" | "mobile"; basePath?: string }) {
  const router = useRouter();
  const { add, setQuickView } = useStore();
  const mobile = variant === "mobile";
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const calm = useRef(false);
  // Calibration mode (add ?calibrate to the URL): click the house to read coordinates for data.ts.
  const [calibrate, setCalibrate] = useState(false);
  const [points, setPoints] = useState<[number, number][]>([]);

  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCalibrate(new URLSearchParams(window.location.search).has("calibrate"));
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-hotspot-ui]")) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onMove = (e: MouseEvent) => {
    if (mobile || calibrate || calm.current || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -3.5, y: ((e.clientX - r.left) / r.width - 0.5) * 4.5 });
  };

  const onCalibrate = (e: MouseEvent) => {
    if (!wrap.current) return;
    e.preventDefault();
    e.stopPropagation();
    const r = wrap.current.getBoundingClientRect();
    const round = (v: number) => Math.round(v * 10) / 10;
    setPoints((p) => [...p, [round(((e.clientX - r.left) / r.width) * 100), round(((e.clientY - r.top) / r.height) * 100)]]);
  };

  const activeRoom = ROOMS.find((r) => r.slug === active);
  const openSpot = open === null ? null : HOUSE_HOTSPOTS[open];
  const openProduct = openSpot ? getProduct(openSpot.product) : null;
  const pts = (poly: [number, number][]) => poly.map((p) => p.join(",")).join(" ");
  const hole = activeRoom ? `M0 0H100V100H0Z M${activeRoom.poly.map((p) => p.join(" ")).join(" L")}Z` : "";

  const labelInner = activeRoom && (
    <span className="flex items-center gap-2.5 rounded-full bg-navy py-1.5 pr-1.5 pl-4 whitespace-nowrap text-white shadow-[0_10px_30px_-8px_rgba(20,27,52,.6)]">
      <span className={cn("font-display font-semibold", mobile ? "text-[13px]" : "text-sm")}>{activeRoom.name}</span>
      <span className="text-xs text-white/75">{roomProductIds(activeRoom).length} products</span>
      <span className="grid h-7 w-7 place-items-center rounded-full bg-electric">
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </span>
  );

  return (
    <div>
      <div
        ref={wrap}
        className="relative mx-auto w-full select-none"
        style={{ aspectRatio: `${HOUSE_IMAGE.width} / ${HOUSE_IMAGE.height}`, perspective: "1600px" }}
        onClickCapture={calibrate ? onCalibrate : undefined}
        onMouseMove={onMove}
        onMouseLeave={() => {
          setTilt({ x: 0, y: 0 });
          if (!mobile) setActive(null);
        }}
      >
        <div className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HOUSE_IMAGE.src}
            alt="Isometric cutaway of the TECHVERSE smart home showing a home office, gaming room and terrace upstairs, and a living room, kitchen and bedroom downstairs"
            draggable={false}
            fetchPriority="high"
            className="h-full w-full object-contain"
          />

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d={hole || "M0 0"} fillRule="evenodd" fill="#fff" className="pointer-events-none transition-opacity duration-300" style={{ opacity: activeRoom ? 0.6 : 0 }} />
            {ROOMS.map((r) => (
              <polygon
                key={r.slug}
                points={pts(r.poly)}
                fill={active === r.slug ? "rgba(72,91,255,0.08)" : "transparent"}
                stroke={active === r.slug ? "#485BFF" : calibrate ? "#FF795B" : "transparent"}
                strokeWidth={2.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="cursor-pointer transition-[fill,stroke] duration-200"
                onMouseEnter={() => !mobile && setActive(r.slug)}
                onClick={() => (mobile ? setActive(active === r.slug ? null : r.slug) : router.push(`${basePath}/${r.slug}`))}
              />
            ))}
            {calibrate && points.length > 0 && <polyline points={pts(points)} fill="none" stroke="#141B34" strokeWidth={2} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" className="pointer-events-none" />}
          </svg>

          {activeRoom &&
            (mobile ? (
              <Link
                key={activeRoom.slug}
                href={`${basePath}/${activeRoom.slug}`}
                className="absolute z-30 -translate-x-1/2 -translate-y-1/2 animate-pop"
                style={{ left: `${Math.min(72, Math.max(28, activeRoom.label[0]))}%`, top: `${activeRoom.label[1]}%` }}
              >
                {labelInner}
              </Link>
            ) : (
              <div key={activeRoom.slug} className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 animate-pop" style={{ left: `${activeRoom.label[0]}%`, top: `${activeRoom.label[1]}%` }}>
                {labelInner}
              </div>
            ))}

          {HOUSE_HOTSPOTS.map((h, i) => {
            // The compact house shows fewer hotspots so every one keeps a comfortable touch target.
            if (mobile && h.desktopOnly) return null;
            const product = getProduct(h.product);
            const isOpen = open === i;
            return (
              <button
                key={`${h.room}-${h.product}`}
                type="button"
                data-hotspot-ui
                aria-label={`Preview ${product.name}, ${formatJD(product.price)}`}
                aria-expanded={mobile ? undefined : isOpen}
                onMouseEnter={() => !mobile && setActive(h.room)}
                onClick={() => (mobile ? setQuickView(product.id) : setOpen(isOpen ? null : i))}
                className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 before:absolute before:-inset-2 before:content-['']"
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
              >
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-electric" style={{ animationDelay: `${(i % 5) * 0.35}s` }} />
                <span
                  className={cn(
                    "relative grid place-items-center rounded-full border-2 border-white text-white shadow-[0_4px_12px_rgba(72,91,255,.5)] transition duration-200 group-hover:scale-110 group-hover:bg-navy",
                    mobile ? "h-[22px] w-[22px]" : "h-7 w-7",
                    isOpen ? "rotate-45 bg-navy" : "bg-electric",
                  )}
                >
                  <Plus className={mobile ? "h-3 w-3" : "h-3.5 w-3.5"} strokeWidth={3} />
                </span>
              </button>
            );
          })}

          {openSpot && openProduct && (
            <div
              data-hotspot-ui
              role="dialog"
              aria-label={`${openProduct.name} preview`}
              className={cn(
                "absolute z-40 w-[272px] animate-pop rounded-3xl border border-line bg-white p-3 shadow-[0_24px_60px_-20px_rgba(20,27,52,.45)]",
                openSpot.x > 60 ? "-translate-x-[calc(100%+22px)]" : "translate-x-[22px]",
                openSpot.y > 55 ? "-translate-y-[calc(100%-18px)]" : "-translate-y-[18px]",
              )}
              style={{ left: `${openSpot.x}%`, top: `${openSpot.y}%` }}
            >
              <button type="button" onClick={() => setOpen(null)} aria-label="Close preview" className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full text-muted transition hover:bg-warm hover:text-navy">
                <X className="h-4 w-4" />
              </button>
              <div className="flex gap-3">
                <ProductImage product={openProduct} className="h-[84px] w-[84px] shrink-0 rounded-2xl" />
                <div className="min-w-0 pr-6">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">{openProduct.brand}</p>
                  <p className="mt-0.5 line-clamp-2 font-display text-[15px] leading-snug font-semibold">{openProduct.name}</p>
                  <p className="mt-1 font-display text-lg font-bold tracking-tight">
                    {formatJD(openProduct.price)}
                    {openProduct.oldPrice && <span className="ml-2 font-sans text-xs font-normal text-muted line-through">{formatJD(openProduct.oldPrice)}</span>}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary btn-sm flex-1"
                  onClick={() => {
                    add(openProduct.id);
                    setOpen(null);
                  }}
                >
                  <ShoppingBag className="h-4 w-4" /> Add to Cart
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setQuickView(openProduct.id);
                    setOpen(null);
                  }}
                >
                  Details
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {calibrate && (
        <div className="mt-3 rounded-2xl bg-navy p-4 text-left text-sm text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="font-display font-semibold">Calibration mode</p>
            <button type="button" onClick={() => setPoints([])} className="rounded-full border border-white/30 px-3 py-1 text-xs font-medium hover:border-white">
              Clear points
            </button>
          </div>
          <p className="mt-1 text-white/75">Click the house to read positions (x, y in %). Room outlines are shown in coral. Paste the values into HOUSE_HOTSPOTS or a room&apos;s poly in src/lib/data.ts.</p>
          <code className="mt-2 block font-mono text-xs break-words select-all">{points.length ? points.map((p) => `[${p[0]}, ${p[1]}]`).join(", ") : "No points yet"}</code>
        </div>
      )}

      {mobile ? (
        <p className="mt-1 text-center text-xs text-muted">Tap a room to explore it, or a + to preview a device.</p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {ROOMS.map((r) => (
            <Link
              key={r.slug}
              href={`${basePath}/${r.slug}`}
              onMouseEnter={() => setActive(r.slug)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(r.slug)}
              onBlur={() => setActive(null)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition",
                active === r.slug ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-navy",
              )}
            >
              {r.name}
              <span className={active === r.slug ? "text-white/70" : "text-muted"}>{roomProductIds(r).length}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

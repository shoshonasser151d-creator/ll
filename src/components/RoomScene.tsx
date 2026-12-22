"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Plus, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { formatJD, getProduct, type Room } from "@/lib/data";
import { cn } from "./ui";

const MIN = 1;
const MAX = 2.6;

/** Zoomable, pannable room illustration with a hotspot on every shoppable device. */
export function RoomScene({
  room,
  setup,
  activeSlot,
  onSelect,
  compact = false,
}: {
  room: Room;
  setup: Record<string, string>;
  activeSlot: string | null;
  onSelect: (slotId: string) => void;
  compact?: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const limit = (v: number, z: number) => {
    const m = (z - 1) * 50;
    return Math.max(-m, Math.min(m, v));
  };
  const zoomTo = (z: number) => {
    const next = Math.max(MIN, Math.min(MAX, Math.round(z * 10) / 10));
    setZoom(next);
    setPan((p) => ({ x: limit(p.x, next), y: limit(p.y, next) }));
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoom === 1) return;
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !box.current) return;
    const r = box.current.getBoundingClientRect();
    setPan({
      x: limit(drag.current.px + ((e.clientX - drag.current.x) / r.width) * 100, zoom),
      y: limit(drag.current.py + ((e.clientY - drag.current.y) / r.height) * 100, zoom),
    });
  };
  const onUp = () => {
    drag.current = null;
    setDragging(false);
  };

  const ctl = cn(
    "grid place-items-center rounded-full bg-white text-navy shadow-[0_2px_10px_rgba(20,27,52,.14)] transition hover:bg-navy hover:text-white disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-navy",
    compact ? "h-9 w-9" : "h-11 w-11",
  );

  return (
    <div
      ref={box}
      className={cn("relative w-full touch-pan-y overflow-hidden select-none", zoom > 1 && (dragging ? "cursor-grabbing touch-none" : "cursor-grab touch-none"))}
      style={{ aspectRatio: "1448 / 1086" }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div
        className={cn("absolute inset-0 will-change-transform", !dragging && "transition-transform duration-300 ease-out")}
        style={{ transform: `translate(${pan.x}%, ${pan.y}%) scale(${zoom})` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={room.image} alt={`Isometric illustration of the ${room.name} with its smart devices`} draggable={false} className="h-full w-full object-contain" />

        {room.slots.map((slot, i) => {
          const product = getProduct(setup[slot.id] ?? slot.options[0]);
          const on = activeSlot === slot.id;
          return (
            <button
              key={slot.id}
              type="button"
              aria-label={`${slot.label}: ${product.name}, ${formatJD(product.price)}`}
              aria-pressed={on}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onSelect(slot.id)}
              className={cn("group absolute before:absolute before:-inset-2 before:content-['']", on ? "z-20" : "z-10 hover:z-20")}
              style={{ left: `${slot.x}%`, top: `${slot.y}%`, transform: `translate(-50%, -50%) scale(${1 / zoom})` }}
            >
              <span className={cn("absolute inset-0 rounded-full bg-electric", !on && "animate-pulse-ring")} style={{ animationDelay: `${(i % 4) * 0.4}s`, opacity: on ? 0 : undefined }} />
              <span
                className={cn(
                  "relative grid place-items-center rounded-full border-2 border-white text-white transition duration-200 group-hover:scale-110",
                  compact ? "h-6 w-6" : "h-8 w-8",
                  on ? "scale-110 bg-navy shadow-[0_0_0_5px_rgba(72,91,255,.35)]" : "bg-electric shadow-[0_4px_12px_rgba(72,91,255,.5)] group-hover:bg-navy",
                )}
              >
                <Plus className={cn("transition-transform duration-200", compact ? "h-3 w-3" : "h-4 w-4", on && "rotate-45")} strokeWidth={3} />
              </span>
              {!compact && (
                <span
                  className={cn(
                    "pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 rounded-xl bg-navy px-3 py-2 text-left whitespace-nowrap text-white shadow-xl transition duration-200",
                    on ? "opacity-100" : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100",
                  )}
                >
                  <span className="block text-[11px] text-white/70">{slot.label}</span>
                  <span className="block font-display text-[13px] font-semibold">
                    {product.name} · {formatJD(product.price)}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className={cn("absolute z-30 flex flex-col", compact ? "right-2.5 bottom-2.5 gap-1.5" : "right-4 bottom-4 gap-2")} onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" className={ctl} aria-label="Zoom in" disabled={zoom >= MAX} onClick={() => zoomTo(zoom + 0.4)}>
          <ZoomIn className="h-[18px] w-[18px]" />
        </button>
        <button type="button" className={ctl} aria-label="Zoom out" disabled={zoom <= MIN} onClick={() => zoomTo(zoom - 0.4)}>
          <ZoomOut className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          className={ctl}
          aria-label="Reset view"
          disabled={zoom === 1}
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
        >
          <RotateCcw className="h-[18px] w-[18px]" />
        </button>
      </div>

      {zoom > 1 && (
        <span className={cn("pointer-events-none absolute z-30 rounded-full bg-navy/85 px-3 py-1.5 text-xs font-medium text-white", compact ? "bottom-2.5 left-2.5" : "bottom-4 left-4")}>
          {Math.round(zoom * 100)}% · drag to move
        </span>
      )}
    </div>
  );
}

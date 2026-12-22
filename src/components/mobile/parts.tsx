"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { Compass, Heart, House, ShoppingBag, User } from "lucide-react";
import { findProduct, type Product } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Badges, ProductDetail, ProductImage, WishButton, cn } from "../ui";

export type Tab = "home" | "explore" | "wishlist" | "cart" | "profile";
export const BACK_KEY = "techverse:mobile-back";

/** Bottom sheet that slides up inside the phone screen. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="absolute inset-0 animate-fade cursor-default bg-navy/45" />
      <div className="no-scrollbar absolute inset-x-0 bottom-0 max-h-[90%] animate-sheet overflow-y-auto overscroll-contain rounded-t-[32px] bg-white pb-7 shadow-[0_-20px_60px_-20px_rgba(20,27,52,.5)]">
        <div className="sticky top-0 z-10 flex justify-center bg-white pt-2.5 pb-2">
          <button type="button" onClick={onClose} aria-label="Close sheet" className="grid h-6 w-20 place-items-center">
            <span className="h-1.5 w-11 rounded-full bg-navy/20" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const ITEMS: { key: Tab; label: string; icon: typeof House; href: string }[] = [
  { key: "home", label: "Home", icon: House, href: "/mobile" },
  { key: "explore", label: "Explore", icon: Compass, href: "/mobile?tab=explore" },
  { key: "wishlist", label: "Wishlist", icon: Heart, href: "/mobile?tab=wishlist" },
  { key: "cart", label: "Cart", icon: ShoppingBag, href: "/mobile?tab=cart" },
  { key: "profile", label: "Profile", icon: User, href: "/mobile?tab=profile" },
];

export function HomeIndicator() {
  return <span aria-hidden="true" className="mx-auto mt-1.5 hidden h-[5px] w-[130px] rounded-full bg-navy sm:block" />;
}

export function BottomNav({ tab }: { tab: Tab }) {
  const { cartCount, wishlist } = useStore();
  return (
    <nav aria-label="App" className="shrink-0 border-t border-line bg-white px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)] sm:pb-2">
      <ul className="flex">
        {ITEMS.map((it) => {
          const on = tab === it.key;
          const badge = it.key === "cart" ? cartCount : it.key === "wishlist" ? wishlist.length : 0;
          return (
            <li key={it.key} className="flex-1">
              <Link href={it.href} aria-current={on ? "page" : undefined} aria-label={badge ? `${it.label}, ${badge} items` : it.label} className="group flex h-[54px] flex-col items-center justify-center gap-0.5">
                <span className={cn("relative grid h-8 w-14 place-items-center rounded-full transition duration-200", on ? "bg-lavender text-electric" : "text-muted group-hover:text-navy")}>
                  <it.icon className="h-[22px] w-[22px]" strokeWidth={on ? 2.2 : 1.8} />
                  {badge > 0 && <span className="absolute -top-0.5 right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-coral px-1 font-display text-[10px] font-bold text-navy">{badge}</span>}
                </span>
                <span className={cn("text-[11px] font-medium", on ? "text-navy" : "text-muted")}>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <HomeIndicator />
    </nav>
  );
}

export function MobileProductSheet({ alts, onSwap, onClose }: { alts?: Product[]; onSwap?: (id: string) => void; onClose?: () => void }) {
  const { quickView, setQuickView } = useStore();
  const product = quickView ? findProduct(quickView) : undefined;
  if (!product) return null;
  const close = () => {
    setQuickView(null);
    onClose?.();
  };
  return (
    <Sheet title={product.name} onClose={close}>
      <div className="px-5">
        <div className="relative overflow-hidden rounded-[24px] bg-warm">
          <ProductImage product={product} className="aspect-[4/3] w-full" />
          <div className="absolute top-3 left-3">
            <Badges product={product} />
          </div>
          <WishButton product={product} className="absolute top-3 right-3 h-11 w-11" />
        </div>
        <div className="mt-4">
          <ProductDetail key={product.id} product={product} dense roomBase="/mobile/room" onAdded={close} onNavigate={close} alts={alts} onSwap={onSwap} />
        </div>
      </div>
    </Sheet>
  );
}

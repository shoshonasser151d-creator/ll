"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, Heart, Menu, Search, ShoppingBag, Smartphone, User, X } from "lucide-react";
import { ROOMS, getRoom } from "@/lib/data";
import { useStore } from "@/lib/store";
import { Logo, Toaster, cn, lockScroll } from "../ui";
import { Overlays } from "./Overlays";

const NAV = [
  { label: "Home", href: "/", match: (p: string) => p === "/" },
  { label: "Shop by Room", href: "/#rooms", match: (p: string) => p.startsWith("/room") },
  { label: "All Products", href: "/products", match: (p: string) => p === "/products" },
  { label: "Special Offers", href: "/products?filter=sale", match: () => false },
  { label: "About Us", href: "/about", match: (p: string) => p === "/about" },
];

export function DesktopShell({ children }: { children: ReactNode }) {
  const { panel, quickView, setPanel, setQuickView } = useStore();
  const pathname = usePathname();

  const overlayOpen = !!(panel || quickView);
  useEffect(() => {
    if (overlayOpen) return lockScroll();
  }, [overlayOpen]);

  useEffect(() => {
    setPanel(null);
    setQuickView(null);
  }, [pathname, setPanel, setQuickView]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-[100] rounded-full bg-navy px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Overlays />
      <Toaster className="fixed top-24 left-1/2 -translate-x-1/2" />
    </div>
  );
}

function Header() {
  const { cartCount, wishlist, savedRooms, setPanel } = useStore();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);

  useEffect(() => {
    setMenu(false);
    setProfile(false);
  }, [pathname]);

  useEffect(() => {
    if (!profile) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-profile]")) setProfile(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [profile]);

  const saved = Object.keys(savedRooms).flatMap((slug) => {
    const room = getRoom(slug);
    return room ? [room] : [];
  });
  const counter = "absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 font-display text-[11px] font-bold text-navy";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <Link href="/" aria-label="TECHVERSE home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => {
            const on = n.match(pathname);
            return (
              <Link
                key={n.label}
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={cn("relative rounded-full px-4 py-2.5 text-[15px] font-medium transition hover:text-electric", on ? "text-navy" : "text-muted")}
              >
                {n.label}
                {on && <span className="absolute inset-x-4 -bottom-[15px] h-0.5 rounded-full bg-electric" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-0.5">
          <button type="button" className="icon-btn" aria-label="Search products" onClick={() => setPanel("search")}>
            <Search className="h-5 w-5" strokeWidth={1.8} />
          </button>
          <button type="button" className="icon-btn" aria-label={`Wishlist, ${wishlist.length} items`} onClick={() => setPanel("wishlist")}>
            <Heart className="h-5 w-5" strokeWidth={1.8} />
            {wishlist.length > 0 && <span className={counter}>{wishlist.length}</span>}
          </button>
          <button type="button" className="icon-btn" aria-label={`Shopping cart, ${cartCount} items`} onClick={() => setPanel("cart")}>
            <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
            {cartCount > 0 && <span className={counter}>{cartCount}</span>}
          </button>
          <div className="relative" data-profile>
            <button type="button" className="icon-btn" aria-label="Your account" aria-expanded={profile} onClick={() => setProfile((v) => !v)}>
              <User className="h-5 w-5" strokeWidth={1.8} />
            </button>
            {profile && (
              <div className="absolute top-[calc(100%+10px)] right-0 w-[300px] animate-pop rounded-3xl border border-line bg-white p-5 shadow-[0_24px_60px_-20px_rgba(20,27,52,.4)]">
                <p className="font-display text-lg font-bold">Welcome, guest</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">Your cart, wishlist and saved rooms are kept on this device.</p>
                <p className="mt-4 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Saved rooms</p>
                {saved.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">None yet. Open a room and choose Save This Room.</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {saved.map((r) => (
                      <li key={r.slug}>
                        <Link href={`/room/${r.slug}`} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-warm">
                          {r.name} <ArrowRight className="h-4 w-4 text-muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link href="/mobile" className="btn btn-ghost btn-sm mt-4 w-full">
                  <Smartphone className="h-4 w-4" /> Open the mobile app
                </Link>
              </div>
            )}
          </div>
          <button type="button" className="icon-btn lg:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menu && (
        <nav aria-label="Mobile" className="shell animate-fade border-t border-line pb-4 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.label} href={n.href} onClick={() => setMenu(false)} className="flex h-12 items-center justify-between border-b border-line font-display font-semibold last:border-0">
              {n.label} <ArrowRight className="h-4 w-4 text-muted" />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function Newsletter() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Please try again.");
      setState("done");
    } catch (err) {
      setError(err instanceof TypeError ? "You seem to be offline. Please try again." : err instanceof Error ? err.message : "Please try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="mt-4 flex items-center gap-2.5 rounded-2xl bg-white/10 px-4 py-3.5 text-sm">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mint text-navy">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
        You&apos;re subscribed. Look out for our next room guide.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="mt-4">
      <div className="flex rounded-full bg-white/10 p-1 focus-within:ring-2 focus-within:ring-[#8E9BFF]">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input id="newsletter-email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/55" />
        <button type="submit" disabled={state === "sending"} className="btn h-10 bg-white px-4 text-sm text-navy hover:bg-electric hover:text-white">
          {state === "sending" ? "Joining…" : "Subscribe"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#FFB5A3]">
          {error}
        </p>
      )}
    </form>
  );
}

const SOCIAL = [
  { name: "Instagram", href: "https://www.instagram.com/", icon: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.4" cy="6.6" r="0.7" fill="currentColor" /></> },
  { name: "X", href: "https://x.com/", icon: <path d="M4.5 4.5l15 15M19.5 4.5l-15 15" /> },
  { name: "YouTube", href: "https://www.youtube.com/", icon: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="M10 9.4v5.2l4.6-2.6z" /></> },
  { name: "Facebook", href: "https://www.facebook.com/", icon: <path d="M14.2 8.4h2.3V5h-2.3a3.7 3.7 0 0 0-3.7 3.7V11H8v3.4h2.5V21h3.4v-6.6h2.4l.5-3.4h-2.9V9a.6.6 0 0 1 .3-.6z" /> },
];

function Footer() {
  const col = "text-xs font-semibold tracking-[0.16em] text-white/60 uppercase";
  const link = "text-[15px] text-white/85 transition hover:text-white hover:underline underline-offset-4";
  return (
    <footer className="mt-10 bg-navy text-white">
      <div className="shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-3">
          <Logo light />
          <p className="mt-4 max-w-[300px] text-[15px] leading-relaxed text-white/75">The electronics store you explore room by room. Walk through a smart home and find the right technology for the way you live.</p>
          <ul className="mt-5 flex gap-2">
            {SOCIAL.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`TECHVERSE on ${s.name}`} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 transition hover:border-white hover:bg-white hover:text-navy">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {s.icon}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className={col}>Shop by Room</h2>
          <ul className="mt-4 space-y-2.5">
            {ROOMS.map((r) => (
              <li key={r.slug}>
                <Link href={`/room/${r.slug}`} className={link}>
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className={col}>Customer Support</h2>
          <ul className="mt-4 space-y-2.5">
            {[["Delivery", "delivery"], ["Secure Payments", "payments"], ["Returns", "returns"], ["Warranty", "warranty"], ["Contact Us", "contact"]].map(([label, id]) => (
              <li key={id}>
                <Link href={`/about#${id}`} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className={col}>About Us</h2>
          <ul className="mt-4 space-y-2.5">
            {[["Our Story", "/about"], ["All Products", "/products"], ["Special Offers", "/products?filter=sale"], ["New Arrivals", "/products?filter=new"], ["Mobile App", "/mobile"]].map(([label, href]) => (
              <li key={label}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <h2 className={col}>Newsletter</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-white/75">Room guides, new arrivals and offers. One email a month.</p>
          <Newsletter />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-white/65">
          <p>© 2026 TECHVERSE. A university UI/UX design project.</p>
          <p>Prices shown are sample prices in Jordanian Dinars (JD).</p>
        </div>
      </div>
    </footer>
  );
}

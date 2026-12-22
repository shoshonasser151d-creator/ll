"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, EyeOff, LayoutGrid, Monitor, Smartphone } from "lucide-react";
import { cn } from "./ui";

const STORAGE = "techverse:preview-hidden";

/**
 * Prototype-only switcher that sits outside the design. Hide it for clean screenshots;
 * press "P" (or click the bottom-left corner of the window) to bring it back.
 */
export function PreviewControl() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(false);

  useEffect(() => {
    if (window.sessionStorage.getItem(STORAGE) === "1") setHidden(true);
  }, []);

  // Collapse back to the small pill after switching views so it never covers the design.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key.toLowerCase() !== "p" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      setHidden((h) => {
        window.sessionStorage.setItem(STORAGE, h ? "0" : "1");
        return !h;
      });
      setNote(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(false), 3200);
    return () => window.clearTimeout(t);
  }, [note]);

  const show = () => {
    window.sessionStorage.setItem(STORAGE, "0");
    setHidden(false);
    setNote(false);
  };
  const hide = () => {
    window.sessionStorage.setItem(STORAGE, "1");
    setHidden(true);
    setNote(true);
  };

  const slug = pathname.match(/\/room\/([^/]+)/)?.[1] ?? "home-office";
  const views = [
    { label: "Desktop Home", href: "/", icon: Monitor, on: pathname === "/" },
    { label: "Desktop Room", href: `/room/${slug}`, icon: Monitor, on: pathname.startsWith("/room/") },
    { label: "Mobile Home", href: "/mobile", icon: Smartphone, on: pathname === "/mobile" },
    { label: "Mobile Room", href: `/mobile/room/${slug}`, icon: Smartphone, on: pathname.startsWith("/mobile/room/") },
  ];

  if (hidden) {
    return (
      <>
        <button type="button" onClick={show} aria-label="Show preview switcher" className="fixed bottom-0 left-0 z-[100] h-5 w-5 cursor-default opacity-0 focus-visible:opacity-100" />
        {note && (
          <p role="status" className="fixed bottom-4 left-4 z-[100] animate-fade rounded-full bg-navy px-4 py-2 text-xs font-medium text-white shadow-xl">
            Preview switcher hidden. Press P to show it again.
          </p>
        )}
      </>
    );
  }

  return (
    <aside aria-label="Prototype preview switcher" className="fixed bottom-4 left-4 z-[100] font-sans max-sm:bottom-24 print:hidden">
      {open ? (
        <div className="w-[186px] animate-pop rounded-[20px] bg-navy p-1.5 text-white shadow-[0_18px_50px_-12px_rgba(20,27,52,.6)]">
          <div className="flex items-center justify-between py-1 pr-1 pl-2.5">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-white/65 uppercase">Preview</span>
            <span className="flex">
              <button type="button" onClick={hide} title="Hide for screenshots (press P to show)" aria-label="Hide preview switcher" className="grid h-7 w-7 place-items-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white">
                <EyeOff className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Collapse preview switcher" className="grid h-7 w-7 place-items-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white">
                <ChevronDown className="h-4 w-4" />
              </button>
            </span>
          </div>
          <nav className="mt-0.5 space-y-0.5">
            {views.map((v) => (
              <Link
                key={v.label}
                href={v.href}
                aria-current={v.on ? "page" : undefined}
                className={cn("flex h-9 items-center gap-2.5 rounded-[14px] px-2.5 text-[13px] font-medium transition", v.on ? "bg-electric text-white" : "text-white/80 hover:bg-white/10 hover:text-white")}
              >
                <v.icon className="h-4 w-4" strokeWidth={1.8} />
                {v.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-label="Open preview switcher"
          className="flex h-10 items-center gap-2 rounded-full bg-navy pr-3 pl-3 text-[13px] font-medium text-white shadow-[0_12px_30px_-10px_rgba(20,27,52,.6)] transition hover:bg-electric"
        >
          <LayoutGrid className="h-4 w-4" />
          <span className="text-white/70">Preview</span>
          <span className="max-sm:hidden">{views.find((v) => v.on)?.label ?? "Switch view"}</span>
          <ChevronDown className="h-4 w-4 rotate-180 text-white/70" />
        </button>
      )}
    </aside>
  );
}

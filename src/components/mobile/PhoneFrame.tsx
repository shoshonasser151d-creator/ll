"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import { Toaster } from "../ui";

const SCREEN_W = 393;
const SCREEN_H = 852;
const BEZEL = 12;

/**
 * Presents the app at the 393 × 852 reference viewport inside a device frame on larger screens
 * (scaled down only if the window is too short), and edge to edge on real phones.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);
  const w = SCREEN_W + BEZEL * 2;
  const h = SCREEN_H + BEZEL * 2;

  useEffect(() => {
    const fit = () => setScale(window.innerWidth < 640 ? 1 : Math.min(1, (window.innerHeight - 32) / h));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [h]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#E9EBF4] sm:py-4">
      <div className="max-sm:h-dvh! max-sm:w-full!" style={{ width: w * scale, height: h * scale }}>
        <div
          className="origin-top-left rounded-[56px] bg-navy shadow-[0_40px_80px_-30px_rgba(20,27,52,.6)] max-sm:h-full! max-sm:w-full! max-sm:transform-none! max-sm:rounded-none max-sm:p-0! max-sm:shadow-none"
          style={{ width: w, height: h, padding: BEZEL, transform: `scale(${scale})` }}
        >
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[44px] bg-warm max-sm:rounded-none">
            <div aria-hidden="true" className="relative hidden h-12 shrink-0 items-end justify-between px-8 pb-2 sm:flex">
              <span className="font-display text-[15px] font-semibold">9:41</span>
              <span className="absolute top-2.5 left-1/2 h-[30px] w-[108px] -translate-x-1/2 rounded-full bg-navy" />
              <span className="flex items-center gap-1.5">
                <Signal className="h-4 w-4" strokeWidth={2.2} />
                <Wifi className="h-4 w-4" strokeWidth={2.2} />
                <BatteryFull className="h-5 w-5" strokeWidth={1.8} />
              </span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">{children}</div>
            <Toaster className="absolute top-14 left-1/2 w-max max-w-[92%] -translate-x-1/2 max-sm:top-4" />
          </div>
        </div>
      </div>
    </div>
  );
}

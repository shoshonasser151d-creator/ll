"use client";

import { useState, type FormEvent } from "react";
import { Banknote, Check, CreditCard, Info } from "lucide-react";
import { CITIES, formatJD } from "@/lib/data";
import { useStore } from "@/lib/store";
import { CartSummary, cn } from "./ui";

interface Confirmation {
  orderNumber: string;
  total: number;
  items: number;
}

/** Simulated checkout: the order is validated and stored, but no payment is ever taken. */
export function CheckoutForm({ onClose }: { onClose: () => void }) {
  const { lines, clearCart, addOrder } = useStore();
  const [payment, setPayment] = useState<"cash" | "card">("cash");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Confirmation | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          city: form.get("city"),
          address: form.get("address"),
          payment,
          items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
        }),
      });
      const json = (await res.json()) as Confirmation & { error?: string };
      if (!res.ok) throw new Error(json.error ?? "We could not place your order. Please try again.");
      setDone(json);
      addOrder({ number: json.orderNumber, total: json.total, items: json.items, date: new Date().toISOString() });
      clearCart();
    } catch (err) {
      setError(err instanceof TypeError ? "You seem to be offline. Check your connection and try again." : err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <span className="grid h-16 w-16 animate-pop place-items-center rounded-full bg-mint text-navy">
          <Check className="h-8 w-8" strokeWidth={2.5} />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">Order confirmed</h3>
        <p className="mt-2 max-w-[320px] text-sm leading-relaxed text-muted">
          Thank you. We&apos;ll call you shortly to arrange delivery of your {done.items} {done.items === 1 ? "item" : "items"}.
        </p>
        <dl className="mt-5 w-full rounded-2xl bg-warm p-4 text-left text-sm">
          <div className="flex justify-between py-1">
            <dt className="text-muted">Order number</dt>
            <dd className="font-display font-semibold">{done.orderNumber}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt className="text-muted">Total on delivery</dt>
            <dd className="font-display font-semibold">{formatJD(done.total)}</dd>
          </div>
        </dl>
        <p className="mt-3 flex items-start gap-2 text-left text-xs leading-relaxed text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> This is a prototype checkout. No payment was taken and nothing will be shipped.
        </p>
        <button type="button" onClick={onClose} className="btn btn-primary mt-6 w-full">
          Continue Shopping
        </button>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-muted">Your cart is empty, so there is nothing to check out yet.</p>
        <button type="button" onClick={onClose} className="btn btn-ghost mt-5">
          Back to Shopping
        </button>
      </div>
    );
  }

  const label = "mb-1.5 block text-sm font-medium";
  const methods = [
    { key: "cash" as const, title: "Cash on delivery", icon: Banknote },
    { key: "card" as const, title: "Card on delivery", icon: CreditCard },
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="co-name" className={label}>
          Full name
        </label>
        <input id="co-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="co-phone" className={label}>
            Phone
          </label>
          <input id="co-phone" name="phone" required type="tel" inputMode="tel" pattern="\+?[0-9 ]{9,15}" title="9 to 15 digits, for example 079 123 4567" placeholder="079 123 4567" autoComplete="tel" className="field" />
        </div>
        <div>
          <label htmlFor="co-city" className={label}>
            City
          </label>
          <select id="co-city" name="city" required defaultValue="Amman" className="field">
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="co-address" className={label}>
          Delivery address
        </label>
        <input id="co-address" name="address" required minLength={5} maxLength={200} placeholder="Street, building, apartment" autoComplete="street-address" className="field" />
      </div>

      <fieldset>
        <legend className={label}>Payment method</legend>
        <div className="grid grid-cols-2 gap-3">
          {methods.map((m) => (
            <label
              key={m.key}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-3 text-sm font-medium transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-electric",
                payment === m.key ? "border-electric bg-lavender/50" : "border-line bg-white hover:border-navy/30",
              )}
            >
              <input type="radio" name="payment" className="sr-only" checked={payment === m.key} onChange={() => setPayment(m.key)} />
              <m.icon className={cn("h-[18px] w-[18px] shrink-0", payment === m.key ? "text-electric" : "text-muted")} />
              {m.title}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rounded-2xl bg-warm p-4">
        <CartSummary />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#FFE9E2] px-3.5 py-3 text-sm text-navy">
          {error}
        </p>
      )}

      <button type="submit" disabled={sending} className="btn btn-primary w-full">
        {sending ? "Placing order…" : "Place Order"}
      </button>
      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Prototype checkout: no real payment is taken.
      </p>
    </form>
  );
}

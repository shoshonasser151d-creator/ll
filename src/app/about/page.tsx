import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Mail, MapPin, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { DesktopShell } from "@/components/desktop/Shell";

export const metadata: Metadata = { title: "About Us — TECHVERSE" };

const SERVICES = [
  { id: "delivery", icon: Truck, title: "Delivery", points: ["Next-day delivery inside Amman on orders placed before 4 pm.", "Two to four working days to the rest of Jordan.", "Free on orders over 50 JD, otherwise a flat 3 JD."] },
  { id: "payments", icon: ShieldCheck, title: "Secure Payments", points: ["Pay by cash or card when your order arrives.", "Checkout details are encrypted in transit.", "We never store card numbers."] },
  { id: "returns", icon: RotateCcw, title: "Easy Returns", points: ["Return unopened products within 14 days for a full refund.", "Faulty on arrival? We collect and replace it free of charge.", "Refunds are issued within five working days."] },
  { id: "warranty", icon: BadgeCheck, title: "Product Warranty", points: ["Every device is official, sealed stock.", "Two-year TECHVERSE warranty on all products.", "Repairs are handled through authorised service centres."] },
];

export default function AboutPage() {
  return (
    <DesktopShell>
      <section className="bg-white">
        <div className="shell grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <p className="eyebrow">About TECHVERSE</p>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.02] font-bold tracking-[-0.035em]">
              We sell technology the way you <span className="text-electric">live with it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Nobody shops for a category. You shop for a quieter bedroom, a faster morning or a better film night. TECHVERSE replaces endless product lists with a home you can walk through, so every device is shown where it belongs, next to the things it works with.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-primary">
                Explore the House <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/products" className="btn btn-ghost">
                Shop All Products
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[36px] bg-lavender p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/room-home-office.jpg" alt="Isometric illustration of a home office" className="w-full mix-blend-multiply" />
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-14 lg:py-16">
        <h2 className="font-display text-[clamp(1.75rem,2.8vw,2.5rem)] font-bold tracking-tight">How we look after you</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {SERVICES.map((s) => (
            <article key={s.id} id={s.id} className="scroll-mt-28 rounded-[28px] border border-line bg-white p-7">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-navy/15 text-electric">
                <s.icon className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold tracking-tight">{s.title}</h3>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-muted">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <article id="contact" className="mt-5 scroll-mt-28 rounded-[28px] bg-navy p-7 text-white sm:p-9">
          <h3 className="font-display text-2xl font-bold tracking-tight">Contact Us</h3>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/75">Our team is available Saturday to Thursday, 9 am to 8 pm.</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-[#9AA6FF]" strokeWidth={1.6} />
              <a href="tel:+96265550142" className="hover:underline">
                +962 6 555 0142
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-[#9AA6FF]" strokeWidth={1.6} />
              <a href="mailto:hello@techverse.example" className="hover:underline">
                hello@techverse.example
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-[#9AA6FF]" strokeWidth={1.6} /> Abdali Boulevard, Amman
            </li>
          </ul>
        </article>
      </section>
    </DesktopShell>
  );
}

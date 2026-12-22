"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { CATEGORIES, PRODUCTS, type Tag } from "@/lib/data";
import { ProductCard } from "../ProductCard";
import { cn } from "../ui";

const TABS: { key: "all" | Tag; label: string }[] = [
  { key: "all", label: "All Products" },
  { key: "bestseller", label: "Best Sellers" },
  { key: "new", label: "New Arrivals" },
  { key: "sale", label: "On Sale" },
];

export function Catalog({ initialFilter }: { initialFilter: "all" | Tag }) {
  const [tab, setTab] = useState(initialFilter);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [q, setQ] = useState("");

  const query = q.trim().toLowerCase();
  const items = PRODUCTS.filter(
    (p) => (tab === "all" || p.tags.includes(tab)) && (category === "all" || p.category === category) && (!query || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query)),
  ).sort((a, b) => (sort === "asc" ? a.price - b.price : sort === "desc" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0));
  const reset = () => {
    setTab("all");
    setCategory("all");
    setQ("");
  };

  return (
    <div className="shell py-10">
      <p className="eyebrow">{tab === "sale" ? "Special Offers" : "The full collection"}</p>
      <h1 className="mt-3 font-display text-[clamp(2.25rem,4.2vw,3.75rem)] leading-none font-bold tracking-[-0.035em]">{tab === "sale" ? "Smart Tech, Smaller Prices." : "All Products"}</h1>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Filter products" className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={cn("h-10 shrink-0 rounded-full px-4 font-display text-sm font-semibold transition", tab === t.key ? "bg-navy text-white" : "text-muted hover:text-navy")}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="flex h-12 min-w-[220px] flex-1 items-center gap-2.5 rounded-full border border-line bg-white px-4 transition focus-within:border-electric focus-within:shadow-[0_0_0_3px_rgba(72,91,255,.2)]">
          <Search className="h-[18px] w-[18px] shrink-0 text-muted" />
          <span className="sr-only">Search the catalogue</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by product or brand" className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-warm hover:text-navy">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="field h-12 w-auto rounded-full pr-8 pl-4">
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="field h-12 w-auto rounded-full pr-8 pl-4">
            <option value="featured">Sort: Featured</option>
            <option value="asc">Price: low to high</option>
            <option value="desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </label>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {items.length} {items.length === 1 ? "product" : "products"}
      </p>

      {items.length === 0 ? (
        <div className="mt-4 rounded-[28px] border border-dashed border-navy/20 px-6 py-16 text-center">
          <p className="font-display text-xl font-bold">No products match</p>
          <p className="mt-1.5 text-muted">Try a different search, or clear the filters to see everything.</p>
          <button type="button" onClick={reset} className="btn btn-dark mt-5">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

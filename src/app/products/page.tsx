import type { Metadata } from "next";
import { Catalog } from "@/components/desktop/Catalog";
import { DesktopShell } from "@/components/desktop/Shell";

export const metadata: Metadata = { title: "All Products — TECHVERSE" };

const FILTERS = ["bestseller", "new", "sale"] as const;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams;
  const initial = FILTERS.find((f) => f === filter) ?? "all";
  return (
    <DesktopShell>
      <Catalog key={initial} initialFilter={initial} />
    </DesktopShell>
  );
}

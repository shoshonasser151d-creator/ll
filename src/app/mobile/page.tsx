import type { Metadata } from "next";
import { MobileApp } from "@/components/mobile/MobileApp";

export const metadata: Metadata = { title: "TECHVERSE App — Discover Your Tech" };

const TABS = ["home", "explore", "wishlist", "cart", "profile"] as const;

export default async function MobileHomePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <MobileApp tab={TABS.find((t) => t === tab) ?? "home"} />;
}

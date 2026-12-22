import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileRoom } from "@/components/mobile/MobileRoom";
import { ROOMS, getRoom } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ROOMS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = getRoom((await params).slug);
  return { title: room ? `${room.name} — TECHVERSE App` : "Room not found — TECHVERSE App" };
}

export default async function MobileRoomPage({ params }: Props) {
  const { slug } = await params;
  if (!getRoom(slug)) notFound();
  return <MobileRoom key={slug} slug={slug} />;
}

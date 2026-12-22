import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomShop } from "@/components/desktop/RoomShop";
import { DesktopShell } from "@/components/desktop/Shell";
import { ROOMS, getRoom } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ROOMS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = getRoom((await params).slug);
  return { title: room ? `Explore Your ${room.name} — TECHVERSE` : "Room not found — TECHVERSE" };
}

export default async function RoomPage({ params }: Props) {
  const { slug } = await params;
  if (!getRoom(slug)) notFound();
  return (
    <DesktopShell>
      <RoomShop key={slug} slug={slug} />
    </DesktopShell>
  );
}

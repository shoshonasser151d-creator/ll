import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureTables } from "@/db/ensure";
import { orders, type OrderItem } from "@/db/schema";
import { CITIES, deliveryFor, findProduct } from "@/lib/data";

export const dynamic = "force-dynamic";

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return bad("The order could not be read. Please try again.");
  }

  const name = text(body.name, 80);
  const phone = text(body.phone, 20);
  const city = text(body.city, 40);
  const address = text(body.address, 200);
  const payment = body.payment === "card" ? "card" : "cash";

  if (name.length < 2) return bad("Please enter your full name.");
  if (!/^\+?[0-9 ]{9,15}$/.test(phone)) return bad("Please enter a valid phone number, for example 079 123 4567.");
  if (!CITIES.includes(city)) return bad("Please choose a delivery city.");
  if (address.length < 5) return bad("Please enter a delivery address.");
  if (!Array.isArray(body.items) || body.items.length === 0) return bad("Your cart is empty.");

  // Prices are always taken from the catalogue, never from the client.
  const items: OrderItem[] = [];
  for (const raw of body.items as { id?: unknown; qty?: unknown }[]) {
    const product = typeof raw?.id === "string" ? findProduct(raw.id) : undefined;
    const qty = Number(raw?.qty);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) return bad("One of the items in your cart is no longer valid.");
    if (!product.inStock) return bad(`${product.name} is out of stock. Please remove it to continue.`);
    items.push({ id: product.id, name: product.name, qty, price: product.price });
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = deliveryFor(subtotal);
  const total = subtotal + delivery;
  const orderNumber = `TV-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

  try {
    await ensureTables();
    await db.insert(orders).values({ orderNumber, customerName: name, phone, city, address, payment, items, subtotal, delivery, total });
  } catch (error) {
    console.error("Order could not be saved", error);
    return NextResponse.json({ error: "We could not place your order right now. Your cart is safe, so please try again." }, { status: 500 });
  }

  return NextResponse.json({ orderNumber, subtotal, delivery, total, items: items.reduce((n, i) => n + i.qty, 0) });
}

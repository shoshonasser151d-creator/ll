import { NextResponse } from "next/server";
import { db } from "@/db";
import { ensureTables } from "@/db/ensure";
import { subscribers } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 160) : "";
  } catch {
    /* handled by the validation below */
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    await ensureTables();
    await db.insert(subscribers).values({ email }).onConflictDoNothing();
  } catch (error) {
    console.error("Subscriber could not be saved", error);
    return NextResponse.json({ error: "We could not subscribe you right now. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { db } from "@/db";
import { vo2maxRecords } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const records = await db
      .select()
      .from(vo2maxRecords)
      .where(eq(vo2maxRecords.userId, user.id))
      .orderBy(desc(vo2maxRecords.date));

    return NextResponse.json(records);
  } catch {
    return NextResponse.json({ error: "Failed to fetch VO2Max records" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { date, vo2max, method, restingHR, maxHR, notes } = body;

    if (!date || !vo2max) {
      return NextResponse.json(
        { error: "Date and VO2Max value are required" },
        { status: 400 }
      );
    }

    const [record] = await db
      .insert(vo2maxRecords)
      .values({
        userId: user.id,
        date: new Date(date),
        vo2max: String(vo2max),
        method: method || null,
        restingHR: restingHR || null,
        maxHR: maxHR || null,
        notes: notes || null,
      })
      .returning();

    return NextResponse.json(record, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create VO2Max record" }, { status: 500 });
  }
}

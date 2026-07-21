import { NextResponse } from "next/server";
import { db } from "@/db";
import { runs } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    const [run] = await db
      .select()
      .from(runs)
      .where(and(eq(runs.id, id), eq(runs.userId, user.id)));

    if (!run) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    return NextResponse.json(run);
  } catch {
    return NextResponse.json({ error: "Failed to fetch run" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { title, date, distance, duration, avgPace, avgHR, maxHR, calories, elevation, notes } = body;

    const calculatedPace = avgPace || (distance && duration ? Math.round((Number(duration) / Number(distance)) * 1000) : undefined);

    const [run] = await db
      .update(runs)
      .set({
        ...(title !== undefined && { title }),
        ...(date && { date: new Date(date) }),
        ...(distance && { distance: String(distance) }),
        ...(duration && { duration: Number(duration) }),
        ...(calculatedPace !== undefined && { avgPace: calculatedPace }),
        ...(avgHR !== undefined && { avgHR }),
        ...(maxHR !== undefined && { maxHR }),
        ...(calories !== undefined && { calories }),
        ...(elevation !== undefined && { elevation }),
        ...(notes !== undefined && { notes }),
      })
      .where(and(eq(runs.id, id), eq(runs.userId, user.id)))
      .returning();

    if (!run) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    return NextResponse.json(run);
  } catch {
    return NextResponse.json({ error: "Failed to update run" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    const [run] = await db
      .delete(runs)
      .where(and(eq(runs.id, id), eq(runs.userId, user.id)))
      .returning();

    if (!run) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete run" }, { status: 500 });
  }
}

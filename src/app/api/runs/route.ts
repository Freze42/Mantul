import { NextResponse } from "next/server";
import { db } from "@/db";
import { runs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { autoSyncVO2MaxFromRun } from "@/lib/vo2max-sync";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const allRuns = await db
      .select()
      .from(runs)
      .where(eq(runs.userId, user.id))
      .orderBy(desc(runs.date));

    return NextResponse.json(allRuns);
  } catch {
    return NextResponse.json({ error: "Failed to fetch runs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { title, date, distance, duration, avgPace, avgHR, maxHR, calories, elevation, notes } = body;

    if (!date || !distance || !duration) {
      return NextResponse.json(
        { error: "Date, distance, and duration are required" },
        { status: 400 }
      );
    }

    // Calculate avg pace if not provided
    const calculatedPace = avgPace || Math.round((Number(duration) / Number(distance)));

    const [run] = await db
      .insert(runs)
      .values({
        userId: user.id,
        title: title || null,
        date: new Date(date),
        distance: String(distance),
        duration: Number(duration),
        avgPace: calculatedPace,
        avgHR: avgHR || null,
        maxHR: maxHR || null,
        calories: calories || null,
        elevation: elevation || null,
        notes: notes || null,
      })
      .returning();

    // Auto-sync VO2Max estimate
    await autoSyncVO2MaxFromRun(user.id, run.id, {
      date: run.date,
      distance: run.distance,
      duration: run.duration,
      avgHR: run.avgHR,
      maxHR: run.maxHR,
    }).catch(() => {}); // Don't fail run creation if VO2Max sync fails

    return NextResponse.json(run, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create run" }, { status: 500 });
  }
}

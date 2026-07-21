import { NextResponse } from "next/server";
import { db } from "@/db";
import { userPrograms, trainingPrograms } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const result = await db
      .select({
        userProgram: userPrograms,
        program: trainingPrograms,
      })
      .from(userPrograms)
      .innerJoin(trainingPrograms, eq(userPrograms.programId, trainingPrograms.id))
      .where(eq(userPrograms.userId, user.id))
      .orderBy(desc(userPrograms.createdAt));

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Failed to fetch user programs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { programId, startDate } = await request.json();

    if (!programId) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 });
    }

    // Check if user already has an active program
    const active = await db
      .select()
      .from(userPrograms)
      .where(eq(userPrograms.userId, user.id));

    const activeProgram = active.find((p) => p.status === "active");
    if (activeProgram) {
      return NextResponse.json(
        { error: "You already have an active program. Pause or complete it first." },
        { status: 400 }
      );
    }

    const [userProgram] = await db
      .insert(userPrograms)
      .values({
        userId: user.id,
        programId,
        startDate: startDate ? new Date(startDate) : new Date(),
        currentWeek: 1,
        currentDay: 1,
        status: "active",
      })
      .returning();

    return NextResponse.json(userProgram, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to start program" }, { status: 500 });
  }
}

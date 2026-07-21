import { NextResponse } from "next/server";
import { db } from "@/db";
import { trainingPrograms, userPrograms } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const programs = await db.select().from(trainingPrograms);
    return NextResponse.json(programs);
  } catch {
    return NextResponse.json({ error: "Failed to fetch programs" }, { status: 500 });
  }
}

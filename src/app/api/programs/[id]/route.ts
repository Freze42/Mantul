import { NextResponse } from "next/server";
import { db } from "@/db";
import { trainingPrograms } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [program] = await db
      .select()
      .from(trainingPrograms)
      .where(eq(trainingPrograms.id, id));

    if (!program) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    return NextResponse.json(program);
  } catch {
    return NextResponse.json({ error: "Failed to fetch program" }, { status: 500 });
  }
}

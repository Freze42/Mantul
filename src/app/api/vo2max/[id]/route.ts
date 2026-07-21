import { NextResponse } from "next/server";
import { db } from "@/db";
import { vo2maxRecords } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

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
    const [record] = await db
      .delete(vo2maxRecords)
      .where(and(eq(vo2maxRecords.id, id), eq(vo2maxRecords.userId, user.id)))
      .returning();

    if (!record) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete VO2Max record" }, { status: 500 });
  }
}

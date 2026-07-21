import { NextResponse } from "next/server";
import { db } from "@/db";
import { userPrograms } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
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
    const { currentWeek, currentDay, status } = body;

    const updates: Record<string, unknown> = {};
    if (currentWeek !== undefined) updates.currentWeek = currentWeek;
    if (currentDay !== undefined) updates.currentDay = currentDay;
    if (status !== undefined) updates.status = status;

    const [updated] = await db
      .update(userPrograms)
      .set(updates)
      .where(and(eq(userPrograms.id, id), eq(userPrograms.userId, user.id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update program" }, { status: 500 });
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
    const [deleted] = await db
      .delete(userPrograms)
      .where(and(eq(userPrograms.id, id), eq(userPrograms.userId, user.id)))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete program" }, { status: 500 });
  }
}

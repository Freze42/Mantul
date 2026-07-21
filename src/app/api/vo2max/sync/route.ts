import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { bulkSyncVO2Max } from "@/lib/vo2max-sync";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const synced = await bulkSyncVO2Max(user.id);

    return NextResponse.json({
      success: true,
      synced,
      message: `${synced} rekaman VO2Max berhasil disinkronkan dari riwayat lari`,
    });
  } catch {
    return NextResponse.json({ error: "Failed to sync VO2Max" }, { status: 500 });
  }
}

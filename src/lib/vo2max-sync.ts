import { db } from "@/db";
import { runs, vo2maxRecords } from "@/db/schema";
import { eq, and, isNull, isNotNull, desc } from "drizzle-orm";
import { estimateVO2MaxFromRun } from "./vo2max-calc";

/**
 * Auto-sync VO2Max estimate from a specific run.
 * Called when a new run is created (manual or upload).
 */
export async function autoSyncVO2MaxFromRun(
  userId: string,
  runId: string,
  runData: {
    date: Date;
    distance: string;
    duration: number;
    avgHR: number | null;
    maxHR: number | null;
  }
): Promise<void> {
  const distanceKm = parseFloat(runData.distance);
  const result = estimateVO2MaxFromRun({
    distanceKm,
    durationSeconds: runData.duration,
    avgHR: runData.avgHR,
    maxHR: runData.maxHR,
  });

  if (!result.vo2max) return;

  // Check if an auto-sync record already exists for this run
  const [existing] = await db
    .select()
    .from(vo2maxRecords)
    .where(
      and(
        eq(vo2maxRecords.userId, userId),
        eq(vo2maxRecords.runId, runId)
      )
    );

  if (existing) {
    // Update existing auto-sync record
    await db
      .update(vo2maxRecords)
      .set({
        vo2max: String(result.vo2max),
        method: result.method,
        confidence: result.confidence,
        date: runData.date,
        restingHR: null,
        maxHR: runData.maxHR,
        notes: `Estimasi otomatis dari lari ${distanceKm.toFixed(1)} km (${formatRunDuration(runData.duration)})`,
      })
      .where(eq(vo2maxRecords.id, existing.id));
  } else {
    // Create new auto-sync record
    await db.insert(vo2maxRecords).values({
      userId,
      date: runData.date,
      vo2max: String(result.vo2max),
      method: result.method,
      maxHR: runData.maxHR,
      notes: `Estimasi otomatis dari lari ${distanceKm.toFixed(1)} km (${formatRunDuration(runData.duration)})`,
      runId,
      autoSync: true,
      confidence: result.confidence,
    });
  }
}

/**
 * Bulk sync: Recalculate VO2Max estimates for all runs that don't have
 * auto-sync records yet. Useful for initial setup or after importing data.
 */
export async function bulkSyncVO2Max(userId: string): Promise<number> {
  // Get all runs for the user
  const allRuns = await db
    .select()
    .from(runs)
    .where(eq(runs.userId, userId))
    .orderBy(desc(runs.date));

  // Get existing auto-sync run IDs
  const existingAutoSync = await db
    .select({ runId: vo2maxRecords.runId })
    .from(vo2maxRecords)
    .where(
      and(
        eq(vo2maxRecords.userId, userId),
        eq(vo2maxRecords.autoSync, true),
        isNotNull(vo2maxRecords.runId)
      )
    );

  const syncedRunIds = new Set(existingAutoSync.map((r) => r.runId));

  let synced = 0;
  for (const run of allRuns) {
    if (syncedRunIds.has(run.id)) continue;

    const distanceKm = parseFloat(run.distance);
    const result = estimateVO2MaxFromRun({
      distanceKm,
      durationSeconds: run.duration,
      avgHR: run.avgHR,
      maxHR: run.maxHR,
    });

    if (!result.vo2max) continue;

    await db.insert(vo2maxRecords).values({
      userId,
      date: run.date,
      vo2max: String(result.vo2max),
      method: result.method,
      maxHR: run.maxHR,
      notes: `Estimasi otomatis dari lari ${distanceKm.toFixed(1)} km (${formatRunDuration(run.duration)})`,
      runId: run.id,
      autoSync: true,
      confidence: result.confidence,
    });

    synced++;
  }

  return synced;
}

function formatRunDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}j ${m}m`;
  return `${m}m ${s}d`;
}

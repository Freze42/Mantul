import { NextResponse } from "next/server";
import { db } from "@/db";
import { runs, userPrograms } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { parseTCX, parseGPX, detectFileType } from "@/lib/file-parser";
import { autoSyncVO2MaxFromRun } from "@/lib/vo2max-sync";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const programId = formData.get("programId") as string | null;
    const programWeek = formData.get("programWeek") as string | null;
    const programDay = formData.get("programDay") as string | null;
    const title = formData.get("title") as string | null;

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    const content = await file.text();
    const fileType = detectFileType(file.name, content);

    if (!fileType) {
      return NextResponse.json(
        { error: "File must be .tcx or .gpx format" },
        { status: 400 }
      );
    }

    let parsed;
    try {
      parsed = fileType === "tcx" ? parseTCX(content) : parseGPX(content);
    } catch (err) {
      return NextResponse.json(
        { error: `Failed to parse ${fileType.toUpperCase()} file: ${err instanceof Error ? err.message : "Invalid format"}` },
        { status: 400 }
      );
    }

    if (parsed.distance <= 0 && parsed.duration <= 0) {
      return NextResponse.json(
        { error: "File contains no usable activity data" },
        { status: 400 }
      );
    }

    const distance = parsed.distance > 0 ? parsed.distance : 0.01;
    const duration = parsed.duration > 0 ? parsed.duration : 1;
    const avgPace = Math.round(duration / distance); // seconds per km (distance is already in km)

    // Calculate calories if not present (rough estimation)
    const calories = parsed.calories || Math.round(distance * 65);

    const [run] = await db
      .insert(runs)
      .values({
        userId: user.id,
        date: parsed.date,
        title: title || null,
        distance: String(distance),
        duration,
        avgPace,
        avgHR: parsed.avgHR,
        maxHR: parsed.maxHR,
        calories,
        elevation: parsed.elevation,
        sourceType: fileType,
        sourceFile: file.name,
        rawData: parsed.rawData,
        programId: programId || null,
        programWeek: programWeek ? parseInt(programWeek) : null,
        programDay: programDay ? parseInt(programDay) : null,
      })
      .returning();

    // Auto-sync VO2Max estimate
    await autoSyncVO2MaxFromRun(user.id, run.id, {
      date: run.date,
      distance: run.distance,
      duration: run.duration,
      avgHR: run.avgHR,
      maxHR: run.maxHR,
    }).catch(() => {}); // Don't fail upload if VO2Max sync fails

    // If linked to a program, advance progress
    if (programId && programWeek && programDay) {
      const week = parseInt(programWeek);
      const day = parseInt(programDay);

      const [userProg] = await db
        .select()
        .from(userPrograms)
        .where(
          and(
            eq(userPrograms.userId, user.id),
            eq(userPrograms.programId, programId),
            eq(userPrograms.status, "active")
          )
        );

      if (userProg && userProg.currentWeek === week && userProg.currentDay === day) {
        // Get the program to know total weeks/days
        const { trainingPrograms } = await import("@/db/schema");
        const [prog] = await db
          .select()
          .from(trainingPrograms)
          .where(eq(trainingPrograms.id, programId));

        const schedule = prog?.schedule as { weeks: { week: number; days: unknown[] }[] } | null;
        const currentWeekData = schedule?.weeks?.find((w) => w.week === week);
        const totalDaysInWeek = currentWeekData?.days?.length || 7;

        let newWeek = week;
        let newDay = day;
        let newStatus = "active";

        if (day < totalDaysInWeek) {
          newDay = day + 1;
        } else if (week < (prog?.durationWeeks || week)) {
          newWeek = week + 1;
          newDay = 1;
        } else {
          newStatus = "completed";
        }

        await db
          .update(userPrograms)
          .set({
            currentWeek: newWeek,
            currentDay: newDay,
            status: newStatus,
          })
          .where(eq(userPrograms.id, userProg.id));
      }
    }

    return NextResponse.json(run, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Failed to process upload" },
      { status: 500 }
    );
  }
}

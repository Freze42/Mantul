import { db } from "./index";
import { users, runs, vo2maxRecords, coachingSessions } from "./schema";
import { hashPassword } from "../lib/auth";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const [existingUser] = await db.select().from(users).where(eq(users.email, "demo@runtrack.pro"));
  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    console.log("👤 Demo user already exists");
  } else {
    const hashedPassword = await hashPassword("password123");
    const [user] = await db
      .insert(users)
      .values({
        name: "Alex Runner",
        email: "demo@runtrack.pro",
        password: hashedPassword,
      })
      .returning();
    userId = user.id;
    console.log("👤 Created demo user: demo@runtrack.pro / password123");
  }

  // Check if runs already exist
  const existingRuns = await db.select().from(runs).where(eq(runs.userId, userId));
  if (existingRuns.length > 0) {
    console.log("🏃 Demo data already seeded, skipping...");
    return;
  }

  // Create realistic run data over the past 3 months
  const now = new Date();
  const runData = [
    // This week
    { title: "Morning Easy Run", daysAgo: 0, distance: "5.23", duration: 1843, avgHR: 142, calories: 380, elevation: 32, notes: "Felt great! Cool morning, perfect conditions." },
    { title: "Interval Training", daysAgo: 2, distance: "8.05", duration: 2520, avgHR: 168, maxHR: 185, calories: 620, elevation: 15, notes: "6x800m at 5K pace. Strong session!" },

    // Last week
    { title: "Long Sunday Run", daysAgo: 4, distance: "15.10", duration: 5436, avgHR: 148, calories: 1050, elevation: 85, notes: "Beautiful route through the park. Felt strong at the end." },
    { title: "Recovery Jog", daysAgo: 5, distance: "4.02", duration: 1560, avgHR: 128, calories: 280, elevation: 8, notes: "Easy recovery after long run." },
    { title: "Tempo Run", daysAgo: 7, distance: "7.50", duration: 2250, avgHR: 162, maxHR: 178, calories: 560, elevation: 42, notes: "3x10 min at threshold pace. Good consistency." },
    { title: "Easy Run", daysAgo: 9, distance: "6.12", duration: 2160, avgHR: 138, calories: 440, elevation: 22, notes: "Relaxed pace, enjoying the sunset." },

    // Two weeks ago
    { title: "Progressive Long Run", daysAgo: 11, distance: "18.05", duration: 6480, avgHR: 152, calories: 1280, elevation: 95, notes: "Progressive effort — last 5K at tempo pace." },
    { title: "Hill Repeats", daysAgo: 13, distance: "6.80", duration: 2520, avgHR: 172, maxHR: 190, calories: 520, elevation: 180, notes: "8x30s hill sprints. Legs burning!" },
    { title: "Steady State Run", daysAgo: 15, distance: "10.00", duration: 3000, avgHR: 155, calories: 720, elevation: 35, notes: "Solid steady effort, consistent pacing." },
    { title: "Easy Recovery", daysAgo: 16, distance: "3.50", duration: 1320, avgHR: 125, calories: 240, elevation: 5, notes: "Shakeout run, feeling fresh." },

    // Three weeks ago
    { title: "5K Race Simulation", daysAgo: 18, distance: "5.00", duration: 1320, avgHR: 178, maxHR: 192, calories: 420, elevation: 18, notes: "22:00 5K! New PR 🎉" },
    { title: "Fartlek Run", daysAgo: 20, distance: "8.30", duration: 2700, avgHR: 158, calories: 600, elevation: 45, notes: "Mix of fast and slow segments. Fun workout." },
    { title: "Weekend Long Run", daysAgo: 22, distance: "14.50", duration: 5220, avgHR: 145, calories: 1020, elevation: 72, notes: "Comfortable long run, negative splits." },
    { title: "Easy Morning Run", daysAgo: 24, distance: "5.80", duration: 2040, avgHR: 135, calories: 400, elevation: 18, notes: "Quiet morning, no headphones. Meditative." },

    // One month ago
    { title: "Speed Work", daysAgo: 28, distance: "7.20", duration: 2160, avgHR: 170, maxHR: 188, calories: 540, elevation: 12, notes: "10x400m with 200m recovery. Fast!" },
    { title: "Trail Run", daysAgo: 30, distance: "12.30", duration: 4680, avgHR: 150, calories: 880, elevation: 220, notes: "Beautiful forest trail. Muddy but fun." },
    { title: "Recovery Run", daysAgo: 32, distance: "4.50", duration: 1680, avgHR: 130, calories: 310, elevation: 10, notes: "Gentle jog to flush the legs." },
    { title: "Tempo Effort", daysAgo: 35, distance: "8.00", duration: 2400, avgHR: 164, maxHR: 180, calories: 590, elevation: 38, notes: "20 min tempo, felt strong and controlled." },

    // 5-6 weeks ago
    { title: "Long Run", daysAgo: 38, distance: "16.50", duration: 5940, avgHR: 149, calories: 1150, elevation: 88, notes: "Steady effort, fueling practice." },
    { title: "Easy 5K", daysAgo: 41, distance: "5.00", duration: 1800, avgHR: 132, calories: 350, elevation: 15, notes: "Conversational pace." },
    { title: "Interval Session", daysAgo: 44, distance: "9.00", duration: 2700, avgHR: 171, maxHR: 187, calories: 680, elevation: 20, notes: "5x1000m at VO2max pace. Tough but rewarding." },

    // 7-8 weeks ago
    { title: "Weekend Long Run", daysAgo: 50, distance: "13.20", duration: 4752, avgHR: 147, calories: 940, elevation: 65, notes: "Negative splits, finished strong." },
    { title: "Recovery Run", daysAgo: 52, distance: "3.80", duration: 1440, avgHR: 125, calories: 260, elevation: 8, notes: "Very easy, just moving the legs." },
    { title: "Hill Workout", daysAgo: 55, distance: "7.50", duration: 2700, avgHR: 169, maxHR: 186, calories: 570, elevation: 195, notes: "6x2min hill repeats. Power building!" },

    // 9+ weeks ago
    { title: "Easy Base Run", daysAgo: 60, distance: "6.50", duration: 2340, avgHR: 140, calories: 470, elevation: 25, notes: "Building aerobic base." },
    { title: "10K Race Pace", daysAgo: 65, distance: "10.00", duration: 2700, avgHR: 175, maxHR: 189, calories: 740, elevation: 30, notes: "Practiced 10K pace. 45 min target." },
    { title: "Long Slow Distance", daysAgo: 70, distance: "20.00", duration: 7200, avgHR: 145, calories: 1400, elevation: 100, notes: "First 20K! Marathon training milestone." },
    { title: "Morning Shuffle", daysAgo: 80, distance: "4.20", duration: 1596, avgHR: 132, calories: 290, elevation: 12, notes: "Coffee run, literally." },
  ];

  for (const run of runData) {
    const date = new Date(now);
    date.setDate(date.getDate() - run.daysAgo);
    date.setHours(6 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60));

    await db.insert(runs).values({
      userId,
      title: run.title,
      date,
      distance: run.distance,
      duration: run.duration,
      avgPace: Math.round((run.duration / parseFloat(run.distance)) * 1000),
      avgHR: run.avgHR,
      maxHR: run.maxHR || null,
      calories: run.calories,
      elevation: run.elevation,
      notes: run.notes,
    });
  }
  console.log(`🏃 Created ${runData.length} runs`);

  // Create VO2Max records
  const vo2maxData = [
    { daysAgo: 1, vo2max: "46.8", method: "Jack Daniels VDOT", restingHR: 52, maxHR: 192 },
    { daysAgo: 15, vo2max: "45.2", method: "Cooper Test", restingHR: 54, maxHR: 190 },
    { daysAgo: 30, vo2max: "44.5", method: "Jack Daniels VDOT", restingHR: 55, maxHR: 190 },
    { daysAgo: 50, vo2max: "43.1", method: "Cooper Test", restingHR: 56, maxHR: 189 },
    { daysAgo: 70, vo2max: "42.0", method: "Beep Test", restingHR: 58, maxHR: 188 },
  ];

  for (const rec of vo2maxData) {
    const date = new Date(now);
    date.setDate(date.getDate() - rec.daysAgo);

    await db.insert(vo2maxRecords).values({
      userId,
      date,
      vo2max: rec.vo2max,
      method: rec.method,
      restingHR: rec.restingHR,
      maxHR: rec.maxHR,
    });
  }
  console.log(`🫁 Created ${vo2maxData.length} VO2Max records`);

  // Create coaching sessions
  const sessionData: { topic: string; daysAgo: number; messages: import("../db/schema").CoachingMessage[] }[] = [
    {
      topic: "Improve my 5K pace",
      daysAgo: 2,
      messages: [
        {
          id: crypto.randomUUID(),
          role: "user" as const,
          content: "Hi Coach! I want to break 20 minutes in the 5K. My current PB is 22:00. What should I do?",
          timestamp: new Date(now.getTime() - 2 * 86400000).toISOString(),
        },
        {
          id: crypto.randomUUID(),
          role: "coach" as const,
          content: `Great goal! Breaking 20 minutes in the 5K is very achievable with the right training. Here's my plan:

🎯 **Target Pace**: 4:00/km (you need to average this for 5K)

📋 **Weekly Training Structure**:
1. **Tuesday**: Interval session — 6-8 x 400m at 3:45-3:50/km pace, 200m jog recovery
2. **Thursday**: Tempo run — 20-25 min at 4:20-4:30/km
3. **Saturday**: Long run — 10-12 km easy at 5:30-6:00/km
4. **Sunday**: Optional recovery jog 3-4 km

🔑 **Key Principles**:
- Your easy runs should be genuinely easy (5:30-6:00/km)
- Hit your target paces in workouts, don't go faster
- Consistency beats intensity

With your current fitness, you can realistically target sub-20 within 8-12 weeks. Let's get started! 💪`,
          timestamp: new Date(now.getTime() - 2 * 86400000 + 5000).toISOString(),
        },
        {
          id: crypto.randomUUID(),
          role: "user" as const,
          content: "That sounds like a solid plan. How often should I do speed work?",
          timestamp: new Date(now.getTime() - 2 * 86400000 + 10000).toISOString(),
        },
        {
          id: crypto.randomUUID(),
          role: "coach" as const,
          content: `Great follow-up! For 5K training, here's the optimal speed work frequency:

📊 **Speed Work Frequency**: 2 times per week maximum

1. **Primary Session** (Tuesday): Short intervals at faster than 5K pace
   - 400m-800m reps at 3:45-3:55/km
   - Full recovery between reps

2. **Secondary Session** (Thursday): Tempo/threshold work
   - 20-40 min at 4:15-4:30/km
   - This builds your lactate threshold

⚠️ **Important Rules**:
- Never do hard sessions on back-to-back days
- If you feel overly fatigued, swap a hard session for an easy run
- Every 4th week, reduce volume by 30% for recovery

The combination of short speed + sustained tempo is the proven formula for 5K success! 🏃‍♂️`,
          timestamp: new Date(now.getTime() - 2 * 86400000 + 15000).toISOString(),
        },
      ],
    },
    {
      topic: "Recovery after hard sessions",
      daysAgo: 10,
      messages: [
        {
          id: crypto.randomUUID(),
          role: "user" as const,
          content: "My legs feel really heavy after long runs. What's the best recovery routine?",
          timestamp: new Date(now.getTime() - 10 * 86400000).toISOString(),
        },
        {
          id: crypto.randomUUID(),
          role: "coach" as const,
          content: `Heavy legs after long runs are completely normal! Here's your optimal recovery routine:

**Immediately After (0-30 min)**:
🥤 Refuel: 20-30g protein + 40-60g carbs (chocolate milk is perfect!)
💧 Rehydrate: Drink 500ml water per 30min of running

**Within 2 Hours**:
🧊 Ice bath (optional): 10-12 min at 10-15°C if legs are really heavy
🦵 Light foam rolling: 5-10 min, focusing on quads, hamstrings, calves

**Next Day**:
🧘 Active recovery: 20-30 min walk or very easy jog
🦵 Full foam rolling session (15-20 min)
🧊 Contrast shower: Alternate 1 min cold / 2 min warm x 3

**Ongoing**:
😴 Sleep 7-9 hours — this is when recovery actually happens
📊 Track your resting HR — if it's elevated, take an extra easy day

The #1 mistake runners make is running too hard on recovery days. Your easy runs should be genuinely easy! 🙏`,
          timestamp: new Date(now.getTime() - 10 * 86400000 + 5000).toISOString(),
        },
      ],
    },
  ];

  for (const session of sessionData) {
    const date = new Date(now);
    date.setDate(date.getDate() - session.daysAgo);

    await db.insert(coachingSessions).values({
      userId,
      date,
      topic: session.topic,
      messages: session.messages,
      status: "active",
    });
  }
  console.log(`💬 Created ${sessionData.length} coaching sessions`);

  console.log("✅ Seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });

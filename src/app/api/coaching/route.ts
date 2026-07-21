import { NextResponse } from "next/server";
import { db } from "@/db";
import { coachingSessions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import type { CoachingMessage } from "@/db/schema";

function generateCoachResponse(
  topic: string,
  userMessage: string,
  previousMessages: CoachingMessage[]
): string {
  const lowerMsg = userMessage.toLowerCase();
  const lowerTopic = topic.toLowerCase();

  // Running pace related
  if (lowerMsg.includes("pace") || lowerMsg.includes("speed") || lowerMsg.includes("faster")) {
    return `Great question about improving your pace! Here are my recommendations:

🎯 **Interval Training**: Add 1-2 interval sessions per week. Try 6-8 x 400m at 5K pace with 200m jog recovery.

📊 **Progressive Overload**: Increase your tempo run pace by 5-10 seconds per km every 2-3 weeks.

💨 **Strides**: After easy runs, do 4-6 x 100m strides at near-sprint pace to improve turnover.

Remember, 80% of your runs should be at an easy, conversational pace. Speed work is the 20% that makes you faster!`;
  }

  // VO2Max related
  if (lowerMsg.includes("vo2") || lowerMsg.includes("endurance") || lowerMsg.includes("stamina")) {
    return `Let me help you improve your VO2Max! Here's what works best:

🔬 **VO2Max Intervals**: 3-5 x 3 minutes at 95-100% max HR, with 2-3 minutes active recovery between reps.

🏔️ **Hill Repeats**: 8-10 x 30-second hill sprints, jog down recovery. Builds both power and aerobic capacity.

⏱️ **Tempo Runs**: 20-40 minutes at roughly 80-85% max HR. This raises your lactate threshold.

Consistent training at the right intensities is key. You can expect VO2Max improvements of 5-15% over 8-12 weeks of targeted training!`;
  }

  // Recovery related
  if (lowerMsg.includes("recover") || lowerMsg.includes("rest") || lowerMsg.includes("sore") || lowerMsg.includes("pain") || lowerMsg.includes("injury")) {
    return `Recovery is just as important as training! Here's my advice:

😴 **Sleep**: Aim for 7-9 hours. This is when your body repairs and adapts.

🧊 **Cold/Heat Therapy**: Ice baths (10-15 min at 10-15°C) within 2 hours of hard sessions can reduce inflammation.

🧘 **Active Recovery**: Easy 20-30 min jogs on rest days at conversational pace increase blood flow without stress.

🥤 **Nutrition**: Consume 20-30g protein + carbs within 30 minutes post-run. Hydrate with electrolytes.

If you're experiencing sharp pain, please consult a sports medicine professional. Don't run through acute pain!`;
  }

  // Beginner related
  if (lowerMsg.includes("beginner") || lowerMsg.includes("start") || lowerMsg.includes("new") || lowerMsg.includes("just began")) {
    return `Welcome to running! 🎉 Here's how to get started safely:

📅 **Couch to 5K Plan**: Start with 3 sessions/week, alternating 1 min run / 1.5 min walk for 20 minutes. Increase run intervals weekly.

👟 **Proper Shoes**: Visit a running store for gait analysis. The right shoes prevent 80% of beginner injuries.

📈 **10% Rule**: Never increase weekly mileage by more than 10% from the previous week.

🫁 **Breathe Easy**: If you can't talk in full sentences, you're running too fast. Slow down!

Consistency beats intensity. Show up regularly, keep it easy, and you'll be amazed at your progress in just 4-6 weeks!`;
  }

  // Race related
  if (lowerMsg.includes("race") || lowerMsg.includes("marathon") || lowerMsg.includes("5k") || lowerMsg.includes("10k") || lowerMsg.includes("half")) {
    return `Race preparation is both physical and mental! Here's your roadmap:

🗓️ **Tapering**: Reduce volume 40-60% in the final 2 weeks before race day, but maintain intensity.

🍝 **Carb Loading**: Increase carb intake to 8-10g/kg body weight 2-3 days before the race.

🏃 **Race Pace**: Start conservative! Aim for negative splits — the second half faster than the first.

💧 **Hydration Strategy**: Practice your race-day hydration in training. 150-250ml every 15-20 minutes.

🧠 **Mental Game**: Break the race into segments. Focus on the next mile, not the finish line.

What distance are you training for? I can give you a more specific plan!`;
  }

  // Topic-based defaults
  if (lowerTopic.includes("speed") || lowerTopic.includes("interval")) {
    return `For your speed training session, here's a structured workout:

🔥 **Today's Speed Workout**:
1. 15 min easy warm-up jog
2. Dynamic stretches (high knees, butt kicks, leg swings)
3. Main set: 6 x 800m at 5K pace, 400m jog recovery
4. 10 min cool-down jog
5. Static stretching

💡 **Key Tips**:
- Hit your target pace on the first rep, don't go faster
- If you can't maintain pace, extend recovery rather than slowing down
- The last 2 reps should feel challenging but controlled

How did the workout feel? Any questions about pacing?`;
  }

  if (lowerTopic.includes("long run") || lowerTopic.includes("distance")) {
    return `Long runs are the backbone of endurance training! Here's your guide:

📏 **Distance**: Your long run should be 20-30% of your weekly mileage. Build gradually.

🐢 **Pace**: Run 60-90 seconds per km slower than your marathon pace. It should feel very easy.

🥤 **Fueling**: Practice taking gels or chews every 40-45 minutes. Train your gut!

🗺️ **Route Planning**: Loop routes near home are safer and let you stash water/fuel.

💪 **Progression**: Add 1-2 km to your long run each week. Every 3-4 weeks, cut back for recovery.

The goal of a long run is time on feet, not speed. Enjoy the journey! 🌄`;
  }

  // General running advice
  return `Thanks for sharing! Let me give you some personalized coaching advice:

📊 **Training Balance**: Follow the 80/20 rule — 80% easy runs, 20% hard efforts.

📅 **Weekly Structure**:
- Monday: Rest or easy cross-training
- Tuesday: Speed work / intervals
- Wednesday: Easy recovery run
- Thursday: Tempo run
- Friday: Rest or easy run
- Saturday: Long run
- Sunday: Rest or active recovery

🎯 **Goal Setting**: Set both process goals (run 4x/week) and outcome goals (5K under 25 min).

📈 **Track Progress**: Log your runs consistently. What gets measured gets improved!

What specific aspect of your running would you like to focus on? I can create more detailed plans for pace, distance, or recovery.`;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const sessions = await db
      .select()
      .from(coachingSessions)
      .where(eq(coachingSessions.userId, user.id))
      .orderBy(desc(coachingSessions.date));

    return NextResponse.json(sessions);
  } catch {
    return NextResponse.json({ error: "Failed to fetch coaching sessions" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { topic, message } = body;

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }

    const userMsg: CoachingMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message || `Hi Coach! I'd like help with ${topic}.`,
      timestamp: new Date().toISOString(),
    };

    const coachMsg: CoachingMessage = {
      id: crypto.randomUUID(),
      role: "coach",
      content: generateCoachResponse(topic, message || topic, []),
      timestamp: new Date().toISOString(),
    };

    const [session] = await db
      .insert(coachingSessions)
      .values({
        userId: user.id,
        date: new Date(),
        topic,
        messages: [userMsg, coachMsg],
        status: "active",
      })
      .returning();

    return NextResponse.json(session, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create coaching session" }, { status: 500 });
  }
}

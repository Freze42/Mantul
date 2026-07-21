import { NextResponse } from "next/server";
import { db } from "@/db";
import { coachingSessions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import type { CoachingMessage } from "@/db/schema";

function generateCoachResponse(
  topic: string,
  userMessage: string
): string {
  const lowerMsg = userMessage.toLowerCase();

  if (lowerMsg.includes("pace") || lowerMsg.includes("speed") || lowerMsg.includes("faster")) {
    return `Great follow-up about pace! Here's what I'd suggest:

🎯 Add one dedicated speed session per week — try Yasso 800s (10 x 800m with equal time recovery).

📊 Track your easy run pace too — if your easy runs are slowing down, you might be overtraining.

💪 Don't forget strength training! Squats, lunges, and plyometrics improve running economy by 5-8%.

Shall I design a specific speed workout for you?`;
  }

  if (lowerMsg.includes("vo2") || lowerMsg.includes("endurance") || lowerMsg.includes("stamina")) {
    return `To keep building your endurance:

📈 Add 10% to your long run each week, then cut back every 4th week.

🫁 Try nasal breathing on easy runs — it naturally limits intensity and builds aerobic base.

🏔️ Hill training is VO2Max gold! Find a hill that takes 60-90 seconds to sprint up.

How's your weekly mileage currently? I can fine-tune the recommendations.`;
  }

  if (lowerMsg.includes("recover") || lowerMsg.includes("rest") || lowerMsg.includes("sore") || lowerMsg.includes("tired")) {
    return `Listen to your body — that's the smartest thing a runner can do! 🧠

📋 **Recovery Checklist**:
- ✅ 7-9 hours of sleep
- ✅ Foam rolling 10 min/day
- ✅ Protein within 30 min post-run
- ✅ At least 1 full rest day per week
- ✅ Deload week every 3-4 weeks

If fatigue persists for more than a week despite rest, consider checking iron levels and thyroid function with your doctor.`;
  }

  if (lowerMsg.includes("plan") || lowerMsg.includes("schedule") || lowerMsg.includes("week")) {
    return `Here's a balanced weekly training plan:

📅 **Weekly Schedule**:
- **Mon**: Rest or 30 min yoga
- **Tue**: Intervals — 8 x 400m at 5K pace, 200m jog
- **Wed**: Easy 40-50 min run
- **Thu**: Tempo — 20 min at comfortably hard pace
- **Fri**: Easy 30 min + 4 x 20 sec strides
- **Sat**: Long run — 60-90 min easy
- **Sun**: Rest or cross-train (bike/swim)

🔄 Adjust distances based on your current fitness level. Consistency over intensity!

Would you like me to adjust this for a specific race goal?`;
  }

  if (lowerMsg.includes("thank") || lowerMsg.includes("thanks") || lowerMsg.includes("great")) {
    return `You're very welcome! 🙌 

Remember, the most important thing is to enjoy the process. Running should be a celebration of what your body can do!

Feel free to come back anytime with questions. Keep logging those runs and I'll keep tracking your progress! 🏃‍♂️💨`;
  }

  return `That's a great point! Let me build on that:

🔍 **Key Insight**: Every runner is different, and what works for one person may need adjustment for you.

📋 **Next Steps**:
1. Try implementing one new thing at a time
2. Give it at least 2-3 weeks before evaluating
3. Track how you feel, not just your times

💡 **Pro Tip**: The best training plan is the one you'll actually follow consistently.

What else would you like to work on? I'm here to help with pace, nutrition, race strategy, or anything else running-related!`;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const [session] = await db
      .select()
      .from(coachingSessions)
      .where(and(eq(coachingSessions.id, id), eq(coachingSessions.userId, user.id)));

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const userMsg: CoachingMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
    };

    const coachMsg: CoachingMessage = {
      id: crypto.randomUUID(),
      role: "coach",
      content: generateCoachResponse(session.topic, message),
      timestamp: new Date().toISOString(),
    };

    const currentMessages = (session.messages as CoachingMessage[]) || [];
    const updatedMessages = [...currentMessages, userMsg, coachMsg];

    const [updated] = await db
      .update(coachingSessions)
      .set({ messages: updatedMessages })
      .where(and(eq(coachingSessions.id, id), eq(coachingSessions.userId, user.id)))
      .returning();

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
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
    const [session] = await db
      .delete(coachingSessions)
      .where(and(eq(coachingSessions.id, id), eq(coachingSessions.userId, user.id)))
      .returning();

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
  }
}

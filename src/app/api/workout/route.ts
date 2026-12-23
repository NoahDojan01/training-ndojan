import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { fitnessPlans, workoutSessions, exerciseLogs } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import type { PlanData } from "@/lib/db/schema";

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const planId = Number(searchParams.get("planId"));
  const week = Number(searchParams.get("week") ?? 1);
  const day = Number(searchParams.get("day") ?? 1);

  const db = getDb();
  const plan = await db.query.fitnessPlans.findFirst({
    where: and(eq(fitnessPlans.id, planId), eq(fitnessPlans.userId, userId)),
  });

  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  const planData = plan.planData as PlanData;
  const weekPlan = planData.weeks.find((w) => w.weekNumber === week);
  const workout = weekPlan?.days.find((d) => d.dayNumber === day);

  if (!workout) return NextResponse.json({ error: "Workout not found" }, { status: 404 });

  // Start session
  const [session] = await db
    .insert(workoutSessions)
    .values({
      userId,
      planId,
      weekNumber: week,
      dayNumber: day,
      workoutName: workout.name,
      status: "in_progress",
    })
    .returning({ id: workoutSessions.id });

  return NextResponse.json({ workout, sessionId: session.id });
}

export async function PATCH(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { sessionId, planId, week, day, durationMinutes, exercises } = await req.json();

  const db = getDb();

  await db
    .update(workoutSessions)
    .set({
      status: "completed",
      completedAt: new Date(),
      durationMinutes,
    })
    .where(and(eq(workoutSessions.id, sessionId), eq(workoutSessions.userId, userId)));

  // Log exercises
  for (let i = 0; i < exercises.length; i++) {
    const ex = exercises[i];
    await db.insert(exerciseLogs).values({
      sessionId,
      exerciseName: ex.exercise.name,
      exerciseOrder: i,
      sets: ex.sets,
      completedAt: new Date(),
    });
  }

  // Advance week if all days in week are done
  const allSessions = await db.query.workoutSessions.findMany({
    where: and(
      eq(workoutSessions.userId, userId),
      eq(workoutSessions.planId, planId),
      eq(workoutSessions.weekNumber, week),
      eq(workoutSessions.status, "completed")
    ),
  });

  const plan = await db.query.fitnessPlans.findFirst({
    where: and(eq(fitnessPlans.id, planId), eq(fitnessPlans.userId, userId)),
  });

  if (plan) {
    const planData = plan.planData as PlanData;
    const weekPlan = planData.weeks.find((w) => w.weekNumber === week);
    if (weekPlan && allSessions.length >= weekPlan.days.length) {
      const nextWeek = week + 1;
      await db
        .update(fitnessPlans)
        .set({
          currentWeek: Math.min(nextWeek, plan.totalWeeks),
          status: nextWeek > plan.totalWeeks ? "completed" : "active",
          updatedAt: new Date(),
        })
        .where(eq(fitnessPlans.id, planId));
    }
  }

  return NextResponse.json({ success: true });
}

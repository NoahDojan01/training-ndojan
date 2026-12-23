import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { users, userProfiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();

  const injuries = body.injuries
    ? body.injuries.split(",").map((s: string) => s.trim()).filter(Boolean)
    : [];

  await db
    .insert(userProfiles)
    .values({
      userId,
      fitnessLevel: body.fitnessLevel,
      primaryGoal: body.primaryGoal,
      equipment: body.equipment,
      daysPerWeek: Number(body.daysPerWeek),
      sessionDuration: Number(body.sessionDuration),
      planDurationWeeks: Number(body.planDurationWeeks),
      age: body.age ? Number(body.age) : null,
      weightKg: body.weightKg ? Number(body.weightKg) : null,
      injuries,
    })
    .onConflictDoUpdate({
      target: [userProfiles.userId],
      set: {
        fitnessLevel: body.fitnessLevel,
        primaryGoal: body.primaryGoal,
        equipment: body.equipment,
        daysPerWeek: Number(body.daysPerWeek),
        sessionDuration: Number(body.sessionDuration),
        planDurationWeeks: Number(body.planDurationWeeks),
        age: body.age ? Number(body.age) : null,
        weightKg: body.weightKg ? Number(body.weightKg) : null,
        injuries,
        updatedAt: new Date(),
      },
    });

  await db
    .update(users)
    .set({ onboardingCompleted: true })
    .where(eq(users.id, userId));

  return NextResponse.json({ success: true });
}

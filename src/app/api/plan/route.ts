import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { generateText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { getDb } from "@/lib/db";
import { userProfiles, fitnessPlans } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { PlanData } from "@/lib/db/schema";

const GOAL_LABELS: Record<string, string> = {
  muscle_gain: "Muskelaufbau",
  fat_loss: "Fettabbau",
  strength: "Kraft",
  endurance: "Ausdauer",
  general_fitness: "Allgemeine Fitness",
};

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Anfänger",
  intermediate: "Fortgeschrittener",
  advanced: "Erfahrener Sportler",
};

export async function POST() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const profile = await db.query.userProfiles.findFirst({
    where: eq(userProfiles.userId, userId),
  });

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const prompt = buildPrompt(profile);

  const { text } = await generateText({
    model: anthropic("claude-sonnet-4-5"),
    system: `Du bist ein erfahrener Fitness-Coach und Trainingsplaner. Du erstellst professionelle, wissenschaftlich fundierte Trainingspläne mit echter progressiver Überlastung.

WICHTIG: Antworte NUR mit gültigem JSON — kein Markdown, keine Erklärungen drumherum.`,
    prompt,
    maxOutputTokens: 8000,
  });

  let planData: PlanData;
  try {
    // Extract JSON from response (handle potential markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found");
    planData = JSON.parse(jsonMatch[0]);
  } catch {
    return NextResponse.json({ error: "Plan generation failed" }, { status: 500 });
  }

  // Deactivate any existing active plan
  await db
    .update(fitnessPlans)
    .set({ status: "paused" })
    .where(eq(fitnessPlans.userId, userId));

  const goalLabel = GOAL_LABELS[profile.primaryGoal] ?? profile.primaryGoal;
  const [inserted] = await db
    .insert(fitnessPlans)
    .values({
      userId,
      name: planData.overview.name,
      description: planData.overview.description,
      totalWeeks: profile.planDurationWeeks,
      planData,
      status: "active",
    })
    .returning({ id: fitnessPlans.id });

  return NextResponse.json({ success: true, planId: inserted.id, goalLabel });
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const plan = await db.query.fitnessPlans.findFirst({
    where: (p, { and, eq }) => and(eq(p.userId, userId), eq(p.status, "active")),
    orderBy: (p, { desc }) => [desc(p.createdAt)],
  });

  return NextResponse.json({ plan });
}

function buildPrompt(profile: typeof userProfiles.$inferSelect): string {
  const goalLabel = GOAL_LABELS[profile.primaryGoal] ?? profile.primaryGoal;
  const levelLabel = LEVEL_LABELS[profile.fitnessLevel] ?? profile.fitnessLevel;

  return `Erstelle einen ${profile.planDurationWeeks}-Wochen Trainingsplan für folgendes Profil:

NUTZER-PROFIL:
- Fitnesslevel: ${levelLabel}
- Hauptziel: ${goalLabel}
- Verfügbare Geräte: ${profile.equipment.join(", ")}
- Trainingstage pro Woche: ${profile.daysPerWeek}
- Einheitsdauer: ${profile.sessionDuration} Minuten
- Alter: ${profile.age ?? "nicht angegeben"}
- Gewicht: ${profile.weightKg ? profile.weightKg + " kg" : "nicht angegeben"}
- Verletzungen: ${profile.injuries?.join(", ") || "keine"}

ANFORDERUNGEN:
1. Nutze echte Periodisierung (z.B. lineare Progression, Wellenperiodisierung, Block-Periodisierung)
2. Jede Woche MUSS sich von der letzten unterscheiden (Volumen, Intensität, Übungsvariation)
3. Baue alle ${profile.planDurationWeeks} Wochen aus (NICHT verkürzen!)
4. Füge alle ${profile.planDurationWeeks / 4 | 0} Wochen eine Deload-Woche ein (reduziertes Volumen)
5. Verwende NUR Equipment aus: ${profile.equipment.join(", ")}
6. Max. ${profile.sessionDuration} Minuten pro Einheit
7. ${profile.daysPerWeek} Trainingstage pro Woche mit optimaler Muskelgruppen-Aufteilung
8. Berücksichtige Verletzungen: ${profile.injuries?.join(", ") || "keine"}

PROGRESSIONSSTRATEGIE für ${goalLabel}:
${getProgressionStrategy(profile.primaryGoal, profile.fitnessLevel)}

Antworte mit GENAU diesem JSON-Format (alle ${profile.planDurationWeeks} Wochen vollständig!):

{
  "overview": {
    "name": "Name des Plans",
    "description": "Kurze Beschreibung (2 Sätze)",
    "goal": "${goalLabel}",
    "philosophy": "Trainingsphilosophie",
    "progressionStrategy": "Wie wird die Progression gesteuert"
  },
  "weeks": [
    {
      "weekNumber": 1,
      "focus": "Worauf liegt der Fokus diese Woche",
      "volumeModifier": 1.0,
      "days": [
        {
          "dayNumber": 1,
          "name": "Name des Trainingstags (z.B. Push / Oberkörper / Beine)",
          "muscleGroups": ["Brust", "Schulter", "Trizeps"],
          "estimatedDuration": 60,
          "exercises": [
            {
              "name": "Übungsname",
              "muscleGroup": "Hauptmuskelgruppe",
              "equipment": "benötigtes Equipment",
              "sets": 4,
              "reps": "8-12",
              "restSeconds": 90,
              "rpe": 7,
              "notes": "Ausführungshinweis falls nötig",
              "progressionHint": "Wie soll diese Übung in den nächsten Wochen gesteigert werden"
            }
          ]
        }
      ]
    }
  ]
}`;
}

function getProgressionStrategy(goal: string, level: string): string {
  const strategies: Record<string, string> = {
    muscle_gain: `- Woche 1-2: Akkumulation (höheres Volumen, 10-15 Wdh, RPE 7-8)
- Woche 3-4: Intensivierung (mittleres Volumen, 6-10 Wdh, RPE 8-9)
- Deload-Woche: 60% Volumen, RPE max 6
- Nächster Block: 5-10% mehr Gewicht als vorheriger Block`,
    fat_loss: `- Metabolisches Kraft-Hypertrophie-Training
- Supersätze und Circuit-Elemente für erhöhten Kalorienverbrauch
- Kürzere Pausen (45-60s), höhere Wiederholungen (12-20)
- Kraft erhalten durch mindestens 2 Verbundübungen pro Session`,
    strength: `- Lineare Periodisierung: Wöchentliche Gewichtssteigerung
- Fokus auf Grundübungen: Kniebeuge, Kreuzheben, Bankdrücken, Schulterdrücken
- Niedrige Wiederholungen (3-6), hohe Intensität (RPE 8-10)
- Deload für CNS-Regeneration nach 3-4 Wochen`,
    endurance: `- Progressiv steigende Volumen und Intensität
- Zirkeltraining und HIIT-Elemente
- Supersets für kardiovaskuläre Ausdauer
- Kraft-Ausdauer-Verhältnis: 60% Kraft, 40% Ausdauer`,
    general_fitness: `- Ausgewogenes Ganzkörper-Training
- Abwechslung zwischen Kraft, Ausdauer und Beweglichkeit
- Moderate Intensität (RPE 6-8), verschiedene Trainingsformen
- Funktionelle Bewegungsmuster priorisieren`,
  };
  return strategies[goal] ?? strategies.general_fitness;
}

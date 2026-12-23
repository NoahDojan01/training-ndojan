import { currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";
import { fitnessPlans, workoutSessions, userProfiles } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import Link from "next/link";
import type { PlanData } from "@/lib/db/schema";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) return null;

  const db = getDb();
  const [plan, profile, recentSessions] = await Promise.all([
    db.query.fitnessPlans.findFirst({
      where: (p, { and, eq }) => and(eq(p.userId, user.id), eq(p.status, "active")),
      orderBy: (p, { desc }) => [desc(p.createdAt)],
    }),
    db.query.userProfiles.findFirst({ where: eq(userProfiles.userId, user.id) }),
    db.query.workoutSessions.findMany({
      where: and(eq(workoutSessions.userId, user.id), eq(workoutSessions.status, "completed")),
      orderBy: [desc(workoutSessions.completedAt)],
      limit: 5,
    }),
  ]);

  const firstName = user.firstName ?? "Sportler";
  const planData = plan?.planData as PlanData | undefined;
  const currentWeekPlan = planData?.weeks?.find((w) => w.weekNumber === (plan?.currentWeek ?? 1));
  const todaysWorkout = currentWeekPlan?.days[0];

  const totalWorkouts = recentSessions.length;
  const thisWeekWorkouts = recentSessions.filter((s) => {
    const d = s.completedAt ?? s.startedAt;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return d > weekAgo;
  }).length;

  return (
    <div>
      {/* Welcome */}
      <div className="animate-fade-in-up" style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 4 }}>
          Hey, {firstName} 👋
        </h1>
        <p style={{ color: "rgba(255,255,255,0.5)" }}>
          {new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Stats Row */}
      <div
        className="animate-fade-in-up"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 12,
          marginBottom: 24,
          animationDelay: "0.1s",
        }}
      >
        <StatCard label="Aktiver Plan" value={plan?.name ?? "—"} icon="📋" small />
        <StatCard label="Aktuelle Woche" value={plan ? `${plan.currentWeek}/${plan.totalWeeks}` : "—"} icon="📅" />
        <StatCard label="Diese Woche" value={`${thisWeekWorkouts}x trainiert`} icon="🔥" />
        <StatCard label="Einheiten gesamt" value={`${totalWorkouts}`} icon="✅" />
      </div>

      {/* Today's Workout */}
      {plan && todaysWorkout && (
        <div
          className="glass animate-fade-in-up"
          style={{ padding: 24, marginBottom: 24, animationDelay: "0.2s" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <span className="badge badge-blue" style={{ marginBottom: 8, display: "inline-flex" }}>
                Heute
              </span>
              <h2 style={{ fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em" }}>
                {todaysWorkout.name}
              </h2>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginTop: 4 }}>
                {todaysWorkout.muscleGroups.join(" · ")} · ~{todaysWorkout.estimatedDuration} Min
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
            {todaysWorkout.exercises.slice(0, 4).map((ex) => (
              <span
                key={ex.name}
                style={{
                  padding: "4px 10px",
                  background: "rgba(255,255,255,0.07)",
                  borderRadius: 8,
                  fontSize: 13,
                  color: "rgba(255,255,255,0.7)",
                }}
              >
                {ex.name}
              </span>
            ))}
            {todaysWorkout.exercises.length > 4 && (
              <span style={{ padding: "4px 10px", fontSize: 13, color: "rgba(255,255,255,0.4)" }}>
                +{todaysWorkout.exercises.length - 4} mehr
              </span>
            )}
          </div>

          <Link
            href={`/workout?planId=${plan.id}&week=${plan.currentWeek}&day=1`}
            className="btn-primary"
            style={{ textDecoration: "none", display: "inline-block" }}
          >
            Training starten →
          </Link>
        </div>
      )}

      {!plan && (
        <div className="glass animate-fade-in-up" style={{ padding: 32, textAlign: "center", animationDelay: "0.2s" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏋️</div>
          <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Noch kein aktiver Plan</h2>
          <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 20 }}>
            Erstelle deinen personalisierten KI-Trainingsplan
          </p>
          <Link href="/onboarding" className="btn-primary" style={{ textDecoration: "none" }}>
            Plan erstellen
          </Link>
        </div>
      )}

      {/* Wochenplan Übersicht */}
      {currentWeekPlan && (
        <div className="animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          <h3 style={{ fontWeight: 600, marginBottom: 12, color: "rgba(255,255,255,0.7)" }}>
            Woche {plan?.currentWeek} — {currentWeekPlan.focus}
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
            {currentWeekPlan.days.map((day) => (
              <Link
                key={day.dayNumber}
                href={`/workout?planId=${plan?.id}&week=${plan?.currentWeek}&day=${day.dayNumber}`}
                style={{ textDecoration: "none" }}
              >
                <div
                  className="glass-sm"
                  style={{
                    padding: "16px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>
                    Tag {day.dayNumber}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{day.name}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
                    {day.exercises.length} Übungen · {day.estimatedDuration} Min
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label, value, icon, small,
}: {
  label: string; value: string; icon: string; small?: boolean;
}) {
  return (
    <div className="glass-sm" style={{ padding: 16 }}>
      <div style={{ fontSize: 20, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: small ? 14 : 22, letterSpacing: "-0.02em", marginBottom: 2 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{label}</div>
    </div>
  );
}

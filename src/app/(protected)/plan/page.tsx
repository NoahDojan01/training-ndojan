import { currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";
import { fitnessPlans } from "@/lib/db/schema";
import { and, eq, desc } from "drizzle-orm";
import Link from "next/link";
import type { PlanData, WeekPlan } from "@/lib/db/schema";

export default async function PlanPage() {
  const user = await currentUser();
  if (!user) return null;

  const db = getDb();
  const plan = await db.query.fitnessPlans.findFirst({
    where: and(eq(fitnessPlans.userId, user.id), eq(fitnessPlans.status, "active")),
    orderBy: [desc(fitnessPlans.createdAt)],
  });

  if (!plan) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>📋</div>
        <h1 style={{ fontWeight: 700, fontSize: 24, marginBottom: 8 }}>Kein aktiver Plan</h1>
        <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 24 }}>
          Erstelle deinen personalisierten KI-Trainingsplan
        </p>
        <Link href="/onboarding" className="btn-primary" style={{ textDecoration: "none" }}>
          Plan erstellen
        </Link>
      </div>
    );
  }

  const planData = plan.planData as PlanData;
  const progressPct = ((plan.currentWeek - 1) / plan.totalWeeks) * 100;

  return (
    <div>
      {/* Plan Header */}
      <div className="glass animate-fade-in-up" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <span className="badge badge-green" style={{ marginBottom: 8, display: "inline-flex" }}>
              Aktiv
            </span>
            <h1 style={{ fontWeight: 700, fontSize: 24, letterSpacing: "-0.03em", marginBottom: 4 }}>
              {plan.name}
            </h1>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>{planData.overview.description}</p>
          </div>
          <Link href="/onboarding" className="btn-glass" style={{ textDecoration: "none", fontSize: 13 }}>
            Neuen Plan erstellen
          </Link>
        </div>

        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 8 }}>
            <span>Woche {plan.currentWeek} von {plan.totalWeeks}</span>
            <span>{Math.round(progressPct)}% abgeschlossen</span>
          </div>
          <div className="progress-bar" style={{ height: 8 }}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Strategy info */}
        <div
          style={{
            marginTop: 20,
            padding: 16,
            background: "rgba(59,130,246,0.08)",
            borderRadius: 12,
            border: "1px solid rgba(59,130,246,0.15)",
          }}
        >
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>Progressionsstrategie</div>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.75)" }}>
            {planData.overview.progressionStrategy}
          </div>
        </div>
      </div>

      {/* Weeks */}
      <div className="animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
        <h2 style={{ fontWeight: 600, fontSize: 18, marginBottom: 16 }}>Alle Wochen</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {planData.weeks.map((week) => (
            <WeekCard key={week.weekNumber} week={week} planId={plan.id} isCurrentWeek={week.weekNumber === plan.currentWeek} />
          ))}
        </div>
      </div>
    </div>
  );
}

function WeekCard({ week, planId, isCurrentWeek }: { week: WeekPlan; planId: number; isCurrentWeek: boolean }) {
  const isDeload = week.volumeModifier < 0.9;

  return (
    <div
      className={isCurrentWeek ? "glass" : "glass-sm"}
      style={{
        padding: 20,
        borderColor: isCurrentWeek ? "rgba(59,130,246,0.4)" : undefined,
        background: isCurrentWeek ? "rgba(59,130,246,0.08)" : undefined,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: isCurrentWeek ? 16 : 0 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: isCurrentWeek
              ? "linear-gradient(135deg, #3b82f6, #8b5cf6)"
              : isDeload
              ? "rgba(245,158,11,0.2)"
              : "rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 13,
            flexShrink: 0,
            color: isDeload && !isCurrentWeek ? "#f59e0b" : "white",
          }}
        >
          {week.weekNumber}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontWeight: isCurrentWeek ? 700 : 500, fontSize: 15 }}>
              Woche {week.weekNumber}
            </span>
            {isCurrentWeek && <span className="badge badge-blue">Aktuell</span>}
            {isDeload && <span className="badge" style={{ background: "rgba(245,158,11,0.15)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.3)" }}>Deload</span>}
          </div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginTop: 2 }}>{week.focus}</div>
        </div>
        <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>
          {week.days.length} Tage
        </div>
      </div>

      {isCurrentWeek && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8 }}>
          {week.days.map((day) => (
            <Link
              key={day.dayNumber}
              href={`/workout?planId=${planId}&week=${week.weekNumber}&day=${day.dayNumber}`}
              style={{ textDecoration: "none" }}
            >
              <div
                style={{
                  padding: "12px 14px",
                  background: "rgba(255,255,255,0.05)",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.08)",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 3 }}>
                  Tag {day.dayNumber}
                </div>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{day.name}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>
                  {day.exercises.length} Übungen
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

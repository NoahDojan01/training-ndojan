import { currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";
import { workoutSessions } from "@/lib/db/schema";
import { and, eq, desc } from "drizzle-orm";

export default async function ProgressPage() {
  const user = await currentUser();
  if (!user) return null;

  const db = getDb();
  const sessions = await db.query.workoutSessions.findMany({
    where: and(eq(workoutSessions.userId, user.id), eq(workoutSessions.status, "completed")),
    orderBy: [desc(workoutSessions.completedAt)],
    limit: 50,
  });

  const totalWorkouts = sessions.length;
  const totalMinutes = sessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);

  // Weekly breakdown
  const weeklyMap = new Map<string, number>();
  sessions.forEach((s) => {
    const d = s.completedAt ?? s.startedAt;
    const weekStart = new Date(d);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const key = weekStart.toISOString().split("T")[0];
    weeklyMap.set(key, (weeklyMap.get(key) ?? 0) + 1);
  });

  const weeklyData = Array.from(weeklyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8)
    .map(([date, count]) => ({ date, count }));

  return (
    <div>
      <h1 style={{ fontWeight: 700, fontSize: 24, letterSpacing: "-0.03em", marginBottom: 24 }}>
        Dein Fortschritt
      </h1>

      {/* Summary stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 12,
          marginBottom: 32,
        }}
      >
        <StatTile icon="🏋️" value={totalWorkouts} label="Trainingseinheiten" />
        <StatTile icon="⏱" value={Math.round(totalMinutes / 60)} label="Stunden trainiert" />
        <StatTile icon="📅" value={weeklyData.length} label="Aktive Wochen" />
        <StatTile
          icon="🔥"
          value={sessions.filter((s) => {
            const d = s.completedAt ?? s.startedAt;
            return d > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          }).length}
          label="Diese Woche"
        />
      </div>

      {/* Activity grid */}
      {weeklyData.length > 0 && (
        <div className="glass" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontWeight: 600, fontSize: 16, marginBottom: 20 }}>Wöchentliche Aktivität</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            {weeklyData.map((w) => (
              <div key={w.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div
                  style={{
                    width: "100%",
                    height: Math.max(8, w.count * 24),
                    background: "linear-gradient(180deg, #3b82f6, #8b5cf6)",
                    borderRadius: 6,
                    minHeight: 8,
                  }}
                />
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>{w.count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Session history */}
      <div>
        <h2 style={{ fontWeight: 600, fontSize: 16, marginBottom: 16 }}>Letzte Einheiten</h2>
        {sessions.length === 0 && (
          <div className="glass" style={{ padding: 32, textAlign: "center" }}>
            <p style={{ color: "rgba(255,255,255,0.4)" }}>Noch keine abgeschlossenen Einheiten.</p>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sessions.map((s) => (
            <div
              key={s.id}
              className="glass-sm"
              style={{ padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{s.workoutName}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>
                  Woche {s.weekNumber} · Tag {s.dayNumber}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#4ade80" }}>
                  {s.durationMinutes ? `${s.durationMinutes} Min` : "—"}
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>
                  {new Date(s.completedAt ?? s.startedAt).toLocaleDateString("de-DE")}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatTile({ icon, value, label }: { icon: string; value: number; label: string }) {
  return (
    <div className="glass-sm" style={{ padding: 20, textAlign: "center" }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: "-0.03em", marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{label}</div>
    </div>
  );
}

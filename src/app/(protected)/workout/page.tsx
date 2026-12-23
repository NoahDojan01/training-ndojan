"use client";

import { Suspense } from "react";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Check, Play, Pause, Square } from "lucide-react";
import type { WorkoutDay, Exercise, ExerciseSet } from "@/lib/db/schema";

type WorkoutState = {
  sessionId: number | null;
  exercises: WorkoutExerciseState[];
  currentExerciseIdx: number;
  startTime: Date;
  elapsedSeconds: number;
};

type WorkoutExerciseState = {
  exercise: Exercise;
  sets: ExerciseSet[];
};

export default function WorkoutPage() {
  return (
    <Suspense>
      <WorkoutContent />
    </Suspense>
  );
}

function WorkoutContent() {
  const params = useSearchParams();
  const router = useRouter();
  const planId = params.get("planId");
  const week = Number(params.get("week") ?? 1);
  const day = Number(params.get("day") ?? 1);

  const [workout, setWorkout] = useState<WorkoutDay | null>(null);
  const [state, setState] = useState<WorkoutState | null>(null);
  const [loading, setLoading] = useState(true);
  const [timerActive, setTimerActive] = useState(false);
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  // Load workout data
  useEffect(() => {
    if (!planId) return;
    fetch(`/api/workout?planId=${planId}&week=${week}&day=${day}`)
      .then((r) => r.json())
      .then((data) => {
        const wd: WorkoutDay = data.workout;
        setWorkout(wd);
        setState({
          sessionId: data.sessionId ?? null,
          startTime: new Date(),
          elapsedSeconds: 0,
          currentExerciseIdx: 0,
          exercises: wd.exercises.map((ex) => ({
            exercise: ex,
            sets: Array.from({ length: ex.sets }, (_, i) => ({
              setNumber: i + 1,
              reps: 0,
              weightKg: 0,
              completed: false,
            })),
          })),
        });
        setLoading(false);
        setTimerActive(true);
      });
  }, [planId, week, day]);

  // Elapsed timer
  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => {
      setState((s) => s ? { ...s, elapsedSeconds: s.elapsedSeconds + 1 } : s);
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  // Rest timer countdown
  useEffect(() => {
    if (restTimer === null || restTimer <= 0) return;
    const id = setTimeout(() => setRestTimer((t) => (t ?? 0) - 1), 1000);
    return () => clearTimeout(id);
  }, [restTimer]);

  function updateSet(exerciseIdx: number, setIdx: number, field: keyof ExerciseSet, value: number | boolean) {
    setState((s) => {
      if (!s) return s;
      const exercises = s.exercises.map((ex, ei) =>
        ei !== exerciseIdx ? ex : {
          ...ex,
          sets: ex.sets.map((set, si) =>
            si !== setIdx ? set : { ...set, [field]: value }
          ),
        }
      );
      return { ...s, exercises };
    });
  }

  function completeSet(exerciseIdx: number, setIdx: number) {
    if (!state) return;
    updateSet(exerciseIdx, setIdx, "completed", true);
    const restSecs = state.exercises[exerciseIdx]?.exercise.restSeconds ?? 90;
    setRestTimer(restSecs);
  }

  async function finishWorkout() {
    if (!state || !planId) return;
    setTimerActive(false);
    setFinished(true);
    await fetch("/api/workout", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: state.sessionId,
        planId: Number(planId),
        week,
        day,
        durationMinutes: Math.round(state.elapsedSeconds / 60),
        exercises: state.exercises,
      }),
    });
  }

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div className="spinner" style={{ width: 36, height: 36 }} />
      </div>
    );
  }

  if (finished) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
        <h1 style={{ fontWeight: 700, fontSize: 28, marginBottom: 8 }}>Training abgeschlossen!</h1>
        <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 32 }}>
          {Math.round((state?.elapsedSeconds ?? 0) / 60)} Minuten · {workout?.name}
        </p>
        <button onClick={() => router.push("/dashboard")} className="btn-primary">
          Zum Dashboard →
        </button>
      </div>
    );
  }

  if (!workout || !state) return null;

  const currentEx = state.exercises[state.currentExerciseIdx];
  const elapsed = state.elapsedSeconds;
  const elapsedStr = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>
            Woche {week} · Tag {day}
          </div>
          <h1 style={{ fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em" }}>
            {workout.name}
          </h1>
        </div>
        <div
          style={{
            fontFamily: "monospace",
            fontSize: 20,
            fontWeight: 700,
            color: "#3b82f6",
            background: "rgba(59,130,246,0.1)",
            padding: "6px 12px",
            borderRadius: 8,
          }}
        >
          {elapsedStr}
        </div>
      </div>

      {/* Rest timer */}
      {restTimer !== null && restTimer > 0 && (
        <div
          className="glass"
          style={{
            padding: 16,
            marginBottom: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "rgba(34,197,94,0.08)",
            borderColor: "rgba(34,197,94,0.25)",
          }}
        >
          <span style={{ color: "#4ade80", fontWeight: 600 }}>⏱ Pause</span>
          <span style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 700, color: "#4ade80" }}>
            {restTimer}s
          </span>
          <button
            onClick={() => setRestTimer(null)}
            style={{
              padding: "4px 12px",
              background: "rgba(34,197,94,0.15)",
              border: "1px solid rgba(34,197,94,0.3)",
              borderRadius: 8,
              color: "#4ade80",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Überspringen
          </button>
        </div>
      )}

      {/* Exercise navigation */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {state.exercises.map((ex, i) => {
          const allDone = ex.sets.every((s) => s.completed);
          return (
            <button
              key={i}
              onClick={() => setState((s) => s ? { ...s, currentExerciseIdx: i } : s)}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: allDone
                  ? "rgba(34,197,94,0.3)"
                  : i === state.currentExerciseIdx
                  ? "linear-gradient(135deg, #3b82f6, #8b5cf6)"
                  : "rgba(255,255,255,0.08)",
                border: `1px solid ${allDone ? "rgba(34,197,94,0.5)" : i === state.currentExerciseIdx ? "transparent" : "rgba(255,255,255,0.1)"}`,
                color: "white",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {allDone ? "✓" : i + 1}
            </button>
          );
        })}
      </div>

      {/* Current Exercise */}
      {currentEx && (
        <div className="glass" style={{ padding: 24, marginBottom: 16 }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginBottom: 4 }}>
              Übung {state.currentExerciseIdx + 1} / {state.exercises.length}
            </div>
            <h2 style={{ fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em", marginBottom: 4 }}>
              {currentEx.exercise.name}
            </h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="badge badge-purple">{currentEx.exercise.muscleGroup}</span>
              <span className="badge badge-blue">{currentEx.exercise.reps} Wdh</span>
              <span style={{ padding: "4px 10px", background: "rgba(255,255,255,0.07)", borderRadius: 100, fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
                {currentEx.exercise.restSeconds}s Pause
              </span>
            </div>
            {currentEx.exercise.notes && (
              <p style={{ marginTop: 8, fontSize: 13, color: "rgba(255,255,255,0.5)", fontStyle: "italic" }}>
                💡 {currentEx.exercise.notes}
              </p>
            )}
          </div>

          {/* Sets table */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "32px 1fr 1fr 44px", gap: 8, padding: "0 4px" }}>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>SET</span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>KG</span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>WDH</span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>✓</span>
            </div>

            {currentEx.sets.map((set, si) => (
              <div
                key={si}
                style={{
                  display: "grid",
                  gridTemplateColumns: "32px 1fr 1fr 44px",
                  gap: 8,
                  alignItems: "center",
                  opacity: set.completed ? 0.6 : 1,
                }}
              >
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: set.completed ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 600,
                    color: set.completed ? "#4ade80" : "rgba(255,255,255,0.6)",
                  }}
                >
                  {set.completed ? "✓" : si + 1}
                </span>

                <input
                  type="number"
                  placeholder="0"
                  value={set.weightKg || ""}
                  disabled={set.completed}
                  onChange={(e) => updateSet(state.currentExerciseIdx, si, "weightKg", Number(e.target.value))}
                  className="input-glass"
                  style={{ padding: "8px 10px", fontSize: 15, textAlign: "center" }}
                />

                <input
                  type="number"
                  placeholder="0"
                  value={set.reps || ""}
                  disabled={set.completed}
                  onChange={(e) => updateSet(state.currentExerciseIdx, si, "reps", Number(e.target.value))}
                  className="input-glass"
                  style={{ padding: "8px 10px", fontSize: 15, textAlign: "center" }}
                />

                <button
                  onClick={() => completeSet(state.currentExerciseIdx, si)}
                  disabled={set.completed}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: set.completed
                      ? "rgba(34,197,94,0.25)"
                      : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                    border: "none",
                    cursor: set.completed ? "default" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    flexShrink: 0,
                  }}
                >
                  <Check size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Exercise navigation */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button
          onClick={() => setState((s) => s ? { ...s, currentExerciseIdx: Math.max(0, s.currentExerciseIdx - 1) } : s)}
          disabled={state.currentExerciseIdx === 0}
          className="btn-glass"
          style={{ flex: 1, opacity: state.currentExerciseIdx === 0 ? 0.4 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
        >
          <ChevronLeft size={16} /> Zurück
        </button>
        {state.currentExerciseIdx < state.exercises.length - 1 ? (
          <button
            onClick={() => setState((s) => s ? { ...s, currentExerciseIdx: s.currentExerciseIdx + 1 } : s)}
            className="btn-primary"
            style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            Weiter <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={finishWorkout}
            className="btn-primary"
            style={{ flex: 1, background: "linear-gradient(135deg, #22c55e, #16a34a)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <Square size={16} /> Training beenden
          </button>
        )}
      </div>
    </div>
  );
}

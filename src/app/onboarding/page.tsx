"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DumbbellLogoFull } from "@/components/ui/logo";

type OnboardingData = {
  fitnessLevel: string;
  primaryGoal: string;
  equipment: string[];
  daysPerWeek: number;
  sessionDuration: number;
  planDurationWeeks: number;
  age: string;
  weightKg: string;
  injuries: string;
};

const STEPS = 6;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    fitnessLevel: "",
    primaryGoal: "",
    equipment: [],
    daysPerWeek: 3,
    sessionDuration: 60,
    planDurationWeeks: 8,
    age: "",
    weightKg: "",
    injuries: "",
  });

  const progress = (step / STEPS) * 100;

  function update(partial: Partial<OnboardingData>) {
    setData((prev) => ({ ...prev, ...partial }));
  }

  function toggleEquipment(item: string) {
    setData((prev) => ({
      ...prev,
      equipment: prev.equipment.includes(item)
        ? prev.equipment.filter((e) => e !== item)
        : [...prev.equipment, item],
    }));
  }

  async function handleFinish() {
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Fehler beim Speichern");
      router.push("/plan-generating");
    } catch {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 540 }}>
        {/* Logo */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <DumbbellLogoFull size={36} />
        </div>

        {/* Progress */}
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
              color: "rgba(255,255,255,0.5)",
              fontSize: 13,
            }}
          >
            <span>Schritt {step} von {STEPS}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Step Content */}
        <div className="glass-lg animate-fade-in-up" style={{ padding: "36px" }}>
          {step === 1 && (
            <StepFitnessLevel value={data.fitnessLevel} onChange={(v) => update({ fitnessLevel: v })} />
          )}
          {step === 2 && (
            <StepGoal value={data.primaryGoal} onChange={(v) => update({ primaryGoal: v })} />
          )}
          {step === 3 && (
            <StepEquipment selected={data.equipment} onToggle={toggleEquipment} />
          )}
          {step === 4 && (
            <StepSchedule data={data} onChange={update} />
          )}
          {step === 5 && (
            <StepPlanDuration value={data.planDurationWeeks} onChange={(v) => update({ planDurationWeeks: v })} />
          )}
          {step === 6 && (
            <StepPersonal data={data} onChange={update} />
          )}

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 36 }}>
            <button
              onClick={() => setStep((s) => s - 1)}
              disabled={step === 1}
              className="btn-glass"
              style={{ opacity: step === 1 ? 0.3 : 1, cursor: step === 1 ? "default" : "pointer" }}
            >
              Zurück
            </button>

            {step < STEPS ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={!canProceed(step, data)}
                className="btn-primary"
                style={{ opacity: canProceed(step, data) ? 1 : 0.4 }}
              >
                Weiter →
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={loading || !canProceed(step, data)}
                className="btn-primary"
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="spinner" style={{ width: 16, height: 16 }} />
                    Speichern...
                  </span>
                ) : (
                  "Plan erstellen 🚀"
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function canProceed(step: number, data: OnboardingData): boolean {
  if (step === 1) return !!data.fitnessLevel;
  if (step === 2) return !!data.primaryGoal;
  if (step === 3) return data.equipment.length > 0;
  if (step === 4) return data.daysPerWeek >= 2;
  if (step === 5) return data.planDurationWeeks >= 4;
  return true;
}

// --- Step Components ---

function SelectCard({
  label, description, icon, selected, onSelect,
}: {
  label: string; description?: string; icon: string; selected: boolean; onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      style={{
        width: "100%",
        padding: "16px 20px",
        borderRadius: 12,
        background: selected ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.05)",
        border: `1px solid ${selected ? "rgba(59,130,246,0.5)" : "rgba(255,255,255,0.1)"}`,
        textAlign: "left",
        cursor: "pointer",
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        gap: 14,
        color: "white",
      }}
    >
      <span style={{ fontSize: 24, flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontWeight: 600, fontSize: 15 }}>{label}</div>
        {description && (
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginTop: 2 }}>{description}</div>
        )}
      </div>
      {selected && (
        <span style={{ marginLeft: "auto", color: "#3b82f6", fontSize: 18 }}>✓</span>
      )}
    </button>
  );
}

function StepFitnessLevel({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const OPTIONS = [
    { value: "beginner", label: "Anfänger", icon: "🌱", description: "Weniger als 6 Monate Erfahrung" },
    { value: "intermediate", label: "Fortgeschrittener", icon: "💪", description: "6 Monate bis 2 Jahre regelmäßiges Training" },
    { value: "advanced", label: "Erfahren", icon: "🏆", description: "Über 2 Jahre konsequentes Training" },
  ];
  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8, letterSpacing: "-0.02em" }}>
        Wie fit bist du?
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
        Das hilft uns den richtigen Startpunkt zu finden.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {OPTIONS.map((o) => (
          <SelectCard key={o.value} {...o} selected={value === o.value} onSelect={() => onChange(o.value)} />
        ))}
      </div>
    </div>
  );
}

function StepGoal({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const OPTIONS = [
    { value: "muscle_gain", label: "Muskelaufbau", icon: "💪", description: "Größer und stärker werden" },
    { value: "fat_loss", label: "Fettabbau", icon: "🔥", description: "Körperfett reduzieren & definieren" },
    { value: "strength", label: "Kraft", icon: "🏋️", description: "Maximalkraft verbessern" },
    { value: "endurance", label: "Ausdauer", icon: "🏃", description: "Kondition und Ausdauer aufbauen" },
    { value: "general_fitness", label: "Allgemeine Fitness", icon: "⚡", description: "Fit, gesund und aktiv bleiben" },
  ];
  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8, letterSpacing: "-0.02em" }}>
        Was ist dein Hauptziel?
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
        Daran orientiert sich der gesamte Plan.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {OPTIONS.map((o) => (
          <SelectCard key={o.value} {...o} selected={value === o.value} onSelect={() => onChange(o.value)} />
        ))}
      </div>
    </div>
  );
}

function StepEquipment({ selected, onToggle }: { selected: string[]; onToggle: (v: string) => void }) {
  const OPTIONS = [
    { value: "bodyweight", label: "Körpergewicht", icon: "🧍", description: "Kein Equipment nötig" },
    { value: "dumbbells", label: "Kurzhanteln", icon: "🏋️", description: "Freie Gewichte" },
    { value: "barbell", label: "Langhantel + Rack", icon: "⚖️", description: "Bankdrücken, Kniebeugen etc." },
    { value: "cable", label: "Kabelzug", icon: "🔗", description: "Kabelmaschinen" },
    { value: "machines", label: "Maschinen", icon: "⚙️", description: "Geführte Geräte" },
    { value: "full_gym", label: "Vollständiges Studio", icon: "🏢", description: "Alles verfügbar" },
  ];
  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8, letterSpacing: "-0.02em" }}>
        Welche Geräte hast du?
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
        Mehrfachauswahl möglich.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {OPTIONS.map((o) => (
          <SelectCard key={o.value} {...o} selected={selected.includes(o.value)} onSelect={() => onToggle(o.value)} />
        ))}
      </div>
    </div>
  );
}

function StepSchedule({ data, onChange }: { data: OnboardingData; onChange: (v: Partial<OnboardingData>) => void }) {
  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8, letterSpacing: "-0.02em" }}>
        Wie oft & wie lange?
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
        Wir richten den Plan nach deiner verfügbaren Zeit aus.
      </p>

      <label style={{ display: "block", marginBottom: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>
          Trainingstage pro Woche: <span style={{ color: "#3b82f6" }}>{data.daysPerWeek}x</span>
        </div>
        <input
          type="range" min={2} max={6} value={data.daysPerWeek}
          onChange={(e) => onChange({ daysPerWeek: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#3b82f6" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>
          <span>2x</span><span>3x</span><span>4x</span><span>5x</span><span>6x</span>
        </div>
      </label>

      <label style={{ display: "block" }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>
          Einheitsdauer: <span style={{ color: "#3b82f6" }}>{data.sessionDuration} Min</span>
        </div>
        <input
          type="range" min={30} max={120} step={15} value={data.sessionDuration}
          onChange={(e) => onChange({ sessionDuration: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#3b82f6" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>
          <span>30</span><span>45</span><span>60</span><span>90</span><span>120 Min</span>
        </div>
      </label>
    </div>
  );
}

function StepPlanDuration({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const OPTIONS = [
    { weeks: 4, label: "4 Wochen", description: "Kurzfristiger Kickstart" },
    { weeks: 8, label: "8 Wochen", description: "Empfohlen für spürbare Ergebnisse" },
    { weeks: 12, label: "12 Wochen", description: "Nachhaltige Transformation" },
    { weeks: 16, label: "16 Wochen", description: "Langfristiger Aufbau" },
  ];
  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8, letterSpacing: "-0.02em" }}>
        Wie lange läuft dein Plan?
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
        Längere Pläne ermöglichen mehr Progression und echte Veränderungen.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {OPTIONS.map((o) => (
          <SelectCard
            key={o.weeks}
            label={o.label}
            description={o.description}
            icon={o.weeks === 8 ? "⭐" : "📅"}
            selected={value === o.weeks}
            onSelect={() => onChange(o.weeks)}
          />
        ))}
      </div>
    </div>
  );
}

function StepPersonal({ data, onChange }: { data: OnboardingData; onChange: (v: Partial<OnboardingData>) => void }) {
  return (
    <div>
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 8, letterSpacing: "-0.02em" }}>
        Noch ein paar Details
      </h2>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 24 }}>
        Optional — hilft dem KI für genauere Empfehlungen.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ display: "block", fontWeight: 500, marginBottom: 6, fontSize: 14 }}>
            Alter
          </label>
          <input
            type="number"
            placeholder="z.B. 25"
            value={data.age}
            onChange={(e) => onChange({ age: e.target.value })}
            className="input-glass"
          />
        </div>
        <div>
          <label style={{ display: "block", fontWeight: 500, marginBottom: 6, fontSize: 14 }}>
            Körpergewicht (kg)
          </label>
          <input
            type="number"
            placeholder="z.B. 75"
            value={data.weightKg}
            onChange={(e) => onChange({ weightKg: e.target.value })}
            className="input-glass"
          />
        </div>
        <div>
          <label style={{ display: "block", fontWeight: 500, marginBottom: 6, fontSize: 14 }}>
            Verletzungen oder Einschränkungen
          </label>
          <textarea
            placeholder="z.B. Knieschmerzen rechts, Schulter..."
            value={data.injuries}
            onChange={(e) => onChange({ injuries: e.target.value })}
            className="input-glass"
            style={{ minHeight: 80, resize: "vertical" }}
          />
        </div>
      </div>
    </div>
  );
}

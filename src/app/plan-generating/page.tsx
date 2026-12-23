"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DumbbellLogo } from "@/components/ui/logo";

const MESSAGES = [
  "Analysiere dein Fitnessprofil...",
  "Berechne optimale Trainingsstruktur...",
  "Erstelle Progressionsplan...",
  "Wähle Übungen aus...",
  "Plane Deload-Wochen ein...",
  "Optimiere Volumen und Intensität...",
  "Finalisiere deinen Plan...",
];

export default function PlanGeneratingPage() {
  const router = useRouter();
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Start generation
    generatePlan();

    // Cycle through messages
    const msgInterval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % MESSAGES.length);
    }, 2500);

    // Fake progress bar
    const progInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) return p;
        return p + Math.random() * 8;
      });
    }, 1000);

    return () => {
      clearInterval(msgInterval);
      clearInterval(progInterval);
    };
  }, []);

  async function generatePlan() {
    try {
      const res = await fetch("/api/plan", { method: "POST" });
      if (!res.ok) throw new Error("Fehler bei der Plangenerierung");
      setProgress(100);
      await new Promise((r) => setTimeout(r, 800));
      router.push("/plan");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unbekannter Fehler");
    }
  }

  if (error) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div className="glass-lg" style={{ padding: 40, textAlign: "center", maxWidth: 400 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Fehler aufgetreten</h2>
          <p style={{ color: "rgba(255,255,255,0.6)", marginBottom: 24 }}>{error}</p>
          <button onClick={() => { setError(null); setProgress(0); generatePlan(); }} className="btn-primary">
            Nochmal versuchen
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        textAlign: "center",
      }}
    >
      {/* Animated logo */}
      <div
        style={{
          marginBottom: 40,
          animation: "float 3s ease-in-out infinite",
        }}
      >
        <DumbbellLogo size={64} />
      </div>

      <h1
        style={{
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          marginBottom: 8,
        }}
      >
        Dein Plan wird erstellt
      </h1>

      <p
        style={{
          color: "rgba(255,255,255,0.5)",
          marginBottom: 48,
          fontSize: 15,
          minHeight: 24,
          transition: "opacity 0.3s ease",
        }}
      >
        {MESSAGES[msgIndex]}
      </p>

      {/* Progress */}
      <div style={{ width: "100%", maxWidth: 360, marginBottom: 16 }}>
        <div className="progress-bar" style={{ height: 8 }}>
          <div
            className="progress-fill"
            style={{ width: `${Math.min(progress, 100)}%`, transition: "width 0.8s ease" }}
          />
        </div>
      </div>

      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 13 }}>
        {Math.round(Math.min(progress, 100))}%
      </p>

      <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, marginTop: 32, maxWidth: 320 }}>
        Claude AI analysiert deine Angaben und erstellt einen personalisierten Plan mit progressiver Überlastung.
      </p>
    </div>
  );
}

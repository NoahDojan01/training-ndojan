"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { UserProfile } from "@clerk/nextjs";

const GOAL_LABELS: Record<string, string> = {
  muscle_gain: "Muskelaufbau", fat_loss: "Fettabbau",
  strength: "Kraft", endurance: "Ausdauer", general_fitness: "Allgemeine Fitness",
};

type Profile = {
  fitnessLevel: string;
  primaryGoal: string;
  equipment: string[];
  daysPerWeek: number;
  sessionDuration: number;
  planDurationWeeks: number;
} | null;

export default function SettingsClient(props: {
  spotifyConnected: boolean;
  profile: Profile;
  userEmail: string;
  userName: string;
}) {
  return (
    <Suspense>
      <SettingsContent {...props} />
    </Suspense>
  );
}

function SettingsContent({
  spotifyConnected,
  profile,
  userEmail,
  userName,
}: {
  spotifyConnected: boolean;
  profile: Profile;
  userEmail: string;
  userName: string;
}) {
  const params = useSearchParams();
  const [spotifyStatus, setSpotifyStatus] = useState<"connected" | "error" | null>(
    spotifyConnected ? "connected" : null
  );

  useEffect(() => {
    const s = params.get("spotify");
    if (s === "success") setSpotifyStatus("connected");
    if (s === "error") setSpotifyStatus("error");
  }, [params]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Profile info */}
      <div className="glass" style={{ padding: 24 }}>
        <h2 style={{ fontWeight: 600, fontSize: 16, marginBottom: 16 }}>Profil</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Row label="Name" value={userName || "—"} />
          <Row label="E-Mail" value={userEmail} />
        </div>
      </div>

      {/* Training Profile */}
      {profile && (
        <div className="glass" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ fontWeight: 600, fontSize: 16 }}>Trainingsprofil</h2>
            <Link href="/onboarding" style={{ fontSize: 13, color: "#3b82f6", textDecoration: "none" }}>
              Bearbeiten
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Row label="Fitnesslevel" value={{ beginner: "Anfänger", intermediate: "Fortgeschrittener", advanced: "Erfahren" }[profile.fitnessLevel] ?? profile.fitnessLevel} />
            <Row label="Ziel" value={GOAL_LABELS[profile.primaryGoal] ?? profile.primaryGoal} />
            <Row label="Trainingstage/Woche" value={`${profile.daysPerWeek}x`} />
            <Row label="Einheitsdauer" value={`${profile.sessionDuration} Minuten`} />
            <Row label="Verfügbare Geräte" value={profile.equipment.join(", ")} />
          </div>
        </div>
      )}

      {/* Spotify */}
      <div className="glass" style={{ padding: 24 }}>
        <h2 style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Spotify</h2>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 16 }}>
          Verknüpfe Spotify, damit deine Playlist beim Training automatisch startet.
        </p>

        {spotifyStatus === "connected" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span
              style={{
                width: 10, height: 10, borderRadius: "50%",
                background: "#1DB954", display: "inline-block",
              }}
            />
            <span style={{ color: "#1DB954", fontWeight: 600 }}>Spotify verbunden</span>
          </div>
        ) : (
          <div>
            {spotifyStatus === "error" && (
              <p style={{ color: "#ef4444", fontSize: 13, marginBottom: 12 }}>
                Verbindung fehlgeschlagen. Bitte versuche es erneut.
              </p>
            )}
            <a
              href="/api/spotify/auth"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 20px",
                background: "#1DB954",
                color: "white",
                borderRadius: 10,
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
                transition: "opacity 0.2s ease",
              }}
            >
              <span style={{ fontSize: 18 }}>🎵</span>
              Mit Spotify verbinden
            </a>
          </div>
        )}
      </div>

      {/* New plan */}
      <div className="glass" style={{ padding: 24 }}>
        <h2 style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Trainingsplan</h2>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, marginBottom: 16 }}>
          Erstelle einen neuen Plan oder passe dein Profil an.
        </p>
        <Link href="/onboarding" className="btn-glass" style={{ textDecoration: "none", display: "inline-block", fontSize: 14 }}>
          Neuen Plan erstellen
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 500, maxWidth: "60%", textAlign: "right" }}>{value}</span>
    </div>
  );
}

import Link from "next/link";
import { DumbbellLogo, DumbbellLogoFull } from "@/components/ui/logo";
import { SignedIn, SignedOut } from "@clerk/nextjs";

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "16px 24px",
          background: "rgba(10, 10, 15, 0.6)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <DumbbellLogoFull size={36} />
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <SignedIn>
            <Link href="/dashboard" className="btn-primary" style={{ textDecoration: "none", fontSize: 14, padding: "10px 20px" }}>
              Zum Dashboard
            </Link>
          </SignedIn>
          <SignedOut>
            <Link href="/sign-in" className="btn-glass" style={{ textDecoration: "none", fontSize: 14, padding: "10px 20px" }}>
              Einloggen
            </Link>
            <Link href="/sign-up" className="btn-primary" style={{ textDecoration: "none", fontSize: 14, padding: "10px 20px" }}>
              Kostenlos starten
            </Link>
          </SignedOut>
        </div>
      </header>

      {/* Hero */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "120px 24px 80px",
        }}
      >
        {/* Badge */}
        <div className="badge badge-blue animate-fade-in-up" style={{ marginBottom: 24 }}>
          <span>✦</span> KI-gestützter Trainingsplan
        </div>

        {/* Headline */}
        <h1
          className="text-display animate-fade-in-up"
          style={{
            animationDelay: "0.1s",
            maxWidth: 800,
            background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.65) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginBottom: 24,
          }}
        >
          Trainiere smarter.
          <br />
          <span
            style={{
              background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Forme dich.
          </span>
        </h1>

        {/* Subline */}
        <p
          className="text-subheading animate-fade-in-up"
          style={{
            animationDelay: "0.2s",
            maxWidth: 560,
            marginBottom: 40,
            lineHeight: 1.6,
          }}
        >
          ForgeFit erstellt dir einen progressiven Trainingsplan — angepasst an
          deine Geräte, dein Ziel und deine Zeit. Jede Woche besser.
        </p>

        {/* CTA */}
        <div
          className="animate-fade-in-up"
          style={{ animationDelay: "0.3s", display: "flex", gap: 12 }}
        >
          <SignedOut>
            <Link
              href="/sign-up"
              className="btn-primary"
              style={{ textDecoration: "none", fontSize: 16, padding: "14px 28px" }}
            >
              Trainingsplan erstellen →
            </Link>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="btn-primary"
              style={{ textDecoration: "none", fontSize: 16, padding: "14px 28px" }}
            >
              Zum Dashboard →
            </Link>
          </SignedIn>
        </div>

        {/* Feature cards */}
        <div
          className="animate-fade-in-up"
          style={{
            animationDelay: "0.5s",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            marginTop: 80,
            maxWidth: 900,
            width: "100%",
          }}
        >
          {FEATURES.map((feature) => (
            <div key={feature.title} className="glass" style={{ padding: "24px", textAlign: "left" }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{feature.icon}</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{feature.title}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, lineHeight: 1.5 }}>
                {feature.description}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "80px 24px", maxWidth: 900, margin: "0 auto" }}>
        <h2 className="text-heading" style={{ textAlign: "center", marginBottom: 48 }}>
          In 3 Schritten zum Plan
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="glass"
              style={{ padding: "28px 32px", display: "flex", gap: 24, alignItems: "flex-start" }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 17, marginBottom: 6 }}>{step.title}</div>
                <div style={{ color: "rgba(255,255,255,0.6)", lineHeight: 1.5 }}>{step.description}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid rgba(255,255,255,0.08)",
          padding: "32px 24px",
          textAlign: "center",
          color: "rgba(255,255,255,0.3)",
          fontSize: 13,
        }}
      >
        <DumbbellLogo size={20} />
        <p style={{ marginTop: 8 }}>© 2025 ForgeFit – training.ndojan.de</p>
      </footer>
    </div>
  );
}

const FEATURES = [
  {
    icon: "🧠",
    title: "KI-Planerstellung",
    description: "Claude AI erstellt einen progressiven Plan mit echter Periodisierung — keine Wiederholungen jede Woche.",
  },
  {
    icon: "📈",
    title: "Progressive Überlastung",
    description: "Volumen, Intensität und Übungen werden wöchentlich angepasst, damit du konstant Fortschritte machst.",
  },
  {
    icon: "🎵",
    title: "Spotify Integration",
    description: "Verknüpfe Spotify und starte deine Trainings-Playlist automatisch wenn du eine Einheit beginnst.",
  },
  {
    icon: "📊",
    title: "Fortschritts-Tracking",
    description: "Verfolge Gewichte, Wiederholungen und deine Entwicklung über Zeit mit detaillierten Analysen.",
  },
];

const STEPS = [
  {
    title: "Profil erstellen",
    description: "Registriere dich und beantworte ein paar Fragen: Welche Geräte hast du? Was ist dein Ziel? Wie oft willst du trainieren?",
  },
  {
    title: "KI generiert deinen Plan",
    description: "Claude AI erstellt einen vollständigen Mehrwochen-Plan mit progressiver Überlastung, Deload-Wochen und optimaler Trainingsverteilung.",
  },
  {
    title: "Trainiere und tracke",
    description: "Starte deine Einheiten, tracke Gewichte und Wiederholungen, verbinde Spotify — und sieh wie du dich Woche für Woche verbesserst.",
  },
];

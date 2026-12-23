"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";

export function NavButtons() {
  const { isSignedIn } = useAuth();

  if (isSignedIn) {
    return (
      <Link href="/dashboard" className="btn-primary" style={{ textDecoration: "none", fontSize: 14, padding: "10px 20px" }}>
        Zum Dashboard
      </Link>
    );
  }

  return (
    <div style={{ display: "flex", gap: 12 }}>
      <Link href="/sign-in" className="btn-glass" style={{ textDecoration: "none", fontSize: 14, padding: "10px 20px" }}>
        Einloggen
      </Link>
      <Link href="/sign-up" className="btn-primary" style={{ textDecoration: "none", fontSize: 14, padding: "10px 20px" }}>
        Kostenlos starten
      </Link>
    </div>
  );
}

export function HeroButton() {
  const { isSignedIn } = useAuth();

  return (
    <Link
      href={isSignedIn ? "/dashboard" : "/sign-up"}
      className="btn-primary"
      style={{ textDecoration: "none", fontSize: 16, padding: "14px 28px" }}
    >
      {isSignedIn ? "Zum Dashboard →" : "Trainingsplan erstellen →"}
    </Link>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { DumbbellLogoFull } from "@/components/ui/logo";
import {
  LayoutDashboard,
  Dumbbell,
  TrendingUp,
  Calendar,
  Settings,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/plan", label: "Plan", icon: Calendar },
  { href: "/workout", label: "Workout", icon: Dumbbell },
  { href: "/progress", label: "Fortschritt", icon: TrendingUp },
  { href: "/settings", label: "Einstellungen", icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/dashboard">
          <DumbbellLogoFull size={32} />
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 500,
                  color: active ? "white" : "rgba(255,255,255,0.55)",
                  background: active ? "rgba(255,255,255,0.1)" : "transparent",
                  border: active ? "1px solid rgba(255,255,255,0.15)" : "1px solid transparent",
                  transition: "all 0.2s ease",
                  textDecoration: "none",
                }}
              >
                <Icon size={15} />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-9 h-9",
              },
            }}
          />
        </div>
      </div>
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: "rgba(10, 10, 15, 0.85)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        padding: "8px 0 calc(8px + env(safe-area-inset-bottom))",
        display: "flex",
        justifyContent: "space-around",
      }}
      className="md:hidden"
    >
      {NAV_ITEMS.slice(0, 4).map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              padding: "6px 12px",
              color: active ? "#3b82f6" : "rgba(255,255,255,0.4)",
              textDecoration: "none",
              transition: "all 0.2s ease",
            }}
          >
            <Icon size={22} />
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 400 }}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

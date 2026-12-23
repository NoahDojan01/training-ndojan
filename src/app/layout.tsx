import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "ForgeFit – Dein KI-Fitnessplan",
  description: "Personalisierte, progressive Trainingspläne powered by AI",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <Suspense fallback={null}>
          <ClerkProvider>
            {/* Liquid Glass Background Mesh */}
            <div className="bg-mesh">
              <div className="bg-orb bg-orb-1" />
              <div className="bg-orb bg-orb-2" />
              <div className="bg-orb bg-orb-3" />
            </div>
            {children}
          </ClerkProvider>
        </Suspense>
      </body>
    </html>
  );
}

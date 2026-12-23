import { currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";
import { users, userProfiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import SettingsClient from "./settings-client";

export default async function SettingsPage() {
  const user = await currentUser();
  if (!user) return null;

  const db = getDb();
  const [dbUser, profile] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, user.id) }),
    db.query.userProfiles.findFirst({ where: eq(userProfiles.userId, user.id) }),
  ]);

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontWeight: 700, fontSize: 24, letterSpacing: "-0.03em", marginBottom: 24 }}>
        Einstellungen
      </h1>
      <SettingsClient
        spotifyConnected={dbUser?.spotifyConnected ?? false}
        profile={profile ?? null}
        userEmail={user.emailAddresses[0]?.emailAddress ?? ""}
        userName={`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()}
      />
    </div>
  );
}

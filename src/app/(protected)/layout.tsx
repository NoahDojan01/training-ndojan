import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { Navbar, MobileNav } from "@/components/layout/navbar";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const db = getDb();

  // Ensure user exists in DB
  const existing = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.id, clerkUser.id),
  });

  if (!existing) {
    await db.insert(users).values({
      id: clerkUser.id,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
      name: `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim(),
    });
    redirect("/onboarding");
  }

  if (!existing.onboardingCompleted) {
    redirect("/onboarding");
  }

  return (
    <div style={{ paddingTop: 64, paddingBottom: 80 }}>
      <Navbar />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        {children}
      </main>
      <MobileNav />
    </div>
  );
}

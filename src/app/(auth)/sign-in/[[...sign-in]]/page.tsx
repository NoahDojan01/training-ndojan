import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { DumbbellLogoFull } from "@/components/ui/logo";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <Suspense>
      <SignInContent />
    </Suspense>
  );
}

function SignInContent() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        padding: "24px",
      }}
    >
      <DumbbellLogoFull size={44} />
      <SignIn
        appearance={{
          elements: {
            rootBox: "w-full max-w-md",
            card: "glass-lg",
            formButtonPrimary: "btn-primary",
            formFieldInput: "input-glass",
          },
        }}
      />
    </div>
  );
}

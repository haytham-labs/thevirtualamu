import Link from "next/link";
import { SignUp } from "@clerk/nextjs";

export const metadata = { title: "Join" };

export default function SignUpPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!configured) {
    return (
      <main className="container-page py-20">
        <div className="mx-auto max-w-lg text-center">
          <h1 className="font-display text-2xl">Sign-up is not configured yet</h1>
          <p className="mt-3 text-sm text-ink-500">
            Accounts open once Clerk keys are set. Until then, the onboarding wizard
            creates a local profile in this browser.
          </p>
          <Link href="/onboarding" className="btn btn-primary mt-6 inline-flex">
            Continue in demo mode
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <SignUp
        appearance={{ variables: { colorPrimary: "#6f3329" } }}
        fallbackRedirectUrl="/onboarding"
        signInUrl="/sign-in"
      />
    </main>
  );
}

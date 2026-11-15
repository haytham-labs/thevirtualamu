import Link from "next/link";
import { SignIn } from "@clerk/nextjs";

export const metadata = { title: "Sign in" };

export default function SignInPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!configured) {
    return (
      <main className="container-page py-20">
        <div className="mx-auto max-w-lg text-center">
          <h1 className="font-display text-2xl">Sign-in is not configured yet</h1>
          <p className="mt-3 text-sm text-ink-500">
            This build has no Clerk keys, so the campus runs in demo mode: the map,
            directory, quests and boards all work, and your profile is stored in this
            browser only.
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
      <SignIn
        appearance={{ variables: { colorPrimary: "#6f3329" } }}
        fallbackRedirectUrl="/campus"
        signUpUrl="/sign-up"
      />
    </main>
  );
}

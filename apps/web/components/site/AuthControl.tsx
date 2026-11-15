"use client";

import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

/**
 * Only rendered when Clerk is configured — `SignedIn` and `UserButton` require
 * a `<ClerkProvider>` above them, so the caller owns the conditional.
 */
export function AuthControl() {
  return (
    <>
      <SignedOut>
        <Link href="/sign-in" className="chip">
          <span aria-hidden>⌘</span>
          <span className="hidden sm:inline">Sign in</span>
        </Link>
      </SignedOut>
      <SignedIn>
        <UserButton
          appearance={{ elements: { avatarBox: "h-8 w-8 ring-1 ring-sand-700/20" } }}
        />
      </SignedIn>
    </>
  );
}

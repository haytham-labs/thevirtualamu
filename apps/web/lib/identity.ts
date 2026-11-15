import { auth, currentUser } from "@clerk/nextjs/server";

/**
 * Identity is Clerk when Clerk keys exist, and absent otherwise.
 *
 * The demo must still stand alone: browsing, the map, the directory and the
 * boards never require a session. Only writes (verification, uploads) do, and
 * they refuse politely when Clerk is not configured instead of falling back to
 * an impersonatable cookie.
 */

export function isIdentityConfigured(): boolean {
  return Boolean(
    process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );
}

export interface Viewer {
  /** Clerk user id — stable, never the email. */
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

/**
 * The signed-in viewer, or null. Never throws: a broken Clerk configuration
 * must degrade to "signed out", not to a 500 on a public page.
 */
export async function getViewer(): Promise<Viewer | null> {
  if (!isIdentityConfigured()) return null;

  try {
    const { userId, sessionClaims } = await auth();
    if (!userId) return null;

    const claims = (sessionClaims ?? {}) as {
      email?: string;
      name?: string;
      picture?: string;
    };

    let email = claims.email ?? null;
    let name = claims.name ?? null;
    let image = claims.picture ?? null;

    // Session claims are cheapest but not always populated; fall back to the
    // Backend API only when something is missing.
    if (!email || !name) {
      const user = await currentUser();
      email =
        email ??
        user?.primaryEmailAddress?.emailAddress ??
        user?.emailAddresses?.[0]?.emailAddress ??
        null;
      name = name ?? user?.fullName ?? user?.firstName ?? null;
      image = image ?? user?.imageUrl ?? null;
    }

    if (!email) return null;
    return { id: userId, email, name, image };
  } catch {
    return null;
  }
}

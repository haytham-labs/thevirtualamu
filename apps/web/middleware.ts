import { NextResponse, type NextRequest } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Clerk middleware, mounted only when Clerk is configured.
 *
 * Everything is public: the campus, the directory and the boards must render for
 * a signed-out visitor. Routes that need a session call `getViewer()` and answer
 * 401 themselves, which keeps the protection next to the data it protects.
 */

const configured = Boolean(
  process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

const passthrough = function passthrough(_request: NextRequest) {
  return NextResponse.next();
};

export default configured ? clerkMiddleware() : passthrough;

export const config = {
  matcher: [
    // Skip Next internals and static files, run on app routes and APIs.
    "/((?!_next|.*\\..*).*)",
    "/(api|trpc)(.*)",
  ],
};

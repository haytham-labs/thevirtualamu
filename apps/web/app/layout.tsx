import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { isIdentityConfigured } from "@/lib/identity";

export const metadata: Metadata = {
  title: {
    default: "The Virtual AMU — Aligarh Muslim University alumni & campus portal",
    template: "%s · The Virtual AMU",
  },
  description:
    "A 2D game-based campus and alumni community for Aligarh Muslim University. Walk the map, find your hall, mentor a student, and keep the Alig spirit alive from anywhere in the world.",
  applicationName: "The Virtual AMU",
  keywords: [
    "AMU",
    "Aligarh Muslim University",
    "Aligs",
    "alumni network",
    "campus map",
    "mentorship",
  ],
  authors: [{ name: "The Virtual AMU" }],
  openGraph: {
    title: "The Virtual AMU",
    description:
      "Walk back into Aligarh from anywhere. Halls, faculties, mushairas and mentorship — in one 2D campus.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#6f3329",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const tree = (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <footer className="border-t border-sand-700/15 bg-sand-50/70 py-8">
          <div className="container-page flex flex-col gap-3 text-sm text-ink-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-display text-base text-ink-800">The Virtual AMU</span>
              {" — "}a community project for Aligarh Muslim University.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/campus" className="hover:text-sand-700">
                Campus
              </Link>
              <Link href="/directory" className="hover:text-sand-700">
                Directory
              </Link>
              <Link href="/thoughts" className="hover:text-sand-700">
                The Chowk
              </Link>
              <Link href="/matrimonials" className="hover:text-sand-700">
                Rishta Board
              </Link>
              <Link href="/jobs" className="hover:text-sand-700">
                Quests
              </Link>
              <Link href="/onboarding" className="hover:text-sand-700">
                Join
              </Link>
              <span className="text-ink-400">Built for Aligs, everywhere.</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );

  // Without Clerk keys the app still renders — identity features degrade, the
  // campus never does.
  return isIdentityConfigured() ? <ClerkProvider>{tree}</ClerkProvider> : tree;
}

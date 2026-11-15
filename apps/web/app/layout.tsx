import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { isIdentityConfigured } from "@/lib/identity";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — Aligarh Muslim University alumni & campus portal`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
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
        <SiteFooter />
      </body>
    </html>
  );

  // Without Clerk keys the app still renders — identity features degrade, the
  // campus never does.
  return isIdentityConfigured() ? <ClerkProvider>{tree}</ClerkProvider> : tree;
}

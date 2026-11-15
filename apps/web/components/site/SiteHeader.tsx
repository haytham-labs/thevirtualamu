"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { levelForXp } from "@amu/shared";
import { NAV_ITEMS } from "@/lib/nav";
import { usePlayer } from "@/game-mechanics/usePlayer";
import { AuthControl } from "@/components/site/AuthControl";

export function SiteHeader() {
  const pathname = usePathname();
  const { profile, xp, hydrated } = usePlayer();
  const level = levelForXp(xp);
  const identityEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="The Virtual AMU — home">
          <span className="brand-mark" aria-hidden>
            A
          </span>
          <span className="flex flex-col">
            <span className="brand-name">The Virtual AMU</span>
            <span className="brand-sub">Aligarh Muslim University</span>
          </span>
        </Link>

        <nav className="nav-links hidden xl:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                data-active={active}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-cta">
          {identityEnabled ? <AuthControl /> : null}
          {hydrated && profile ? (
            <Link href="/onboarding" className="chip" title="Your Alig profile">
              <span aria-hidden>{level.level >= 4 ? "◈" : "✦"}</span>
              <span className="hidden sm:inline">
                {profile.name.split(" ")[0]} · L{level.level}
              </span>
              <span className="sm:hidden">L{level.level}</span>
            </Link>
          ) : (
            <Link href="/onboarding" className="chip">
              <span aria-hidden>✦</span>
              Join the campus
            </Link>
          )}
          <Link href="/campus" className="btn btn-primary btn-sm">
            <span className="hidden sm:inline">Enter campus</span>
            <span className="sm:hidden">Enter</span>
          </Link>
        </div>
      </div>

      <div className="px-3 pb-2 xl:hidden">
        <nav className="nav-links" aria-label="Primary mobile">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                data-active={active}
              >
                <span aria-hidden className="mr-1">
                  {item.glyph}
                </span>
                {item.shortLabel}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

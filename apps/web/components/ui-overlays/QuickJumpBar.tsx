"use client";

import Link from "next/link";
import { QUICK_JUMP } from "@/lib/nav";

export function QuickJumpBar() {
  return (
    <nav className="quick-jump hud-panel" aria-label="Quick jump">
      {QUICK_JUMP.map((item) => (
        <Link key={item.href} href={item.href}>
          <span aria-hidden>{item.glyph}</span>
          {item.label}
        </Link>
      ))}
      <span className="mx-1 h-5 w-px bg-sand-100/15" aria-hidden />
      <Link href="/onboarding">
        <span aria-hidden>◈</span>
        You
      </Link>
    </nav>
  );
}

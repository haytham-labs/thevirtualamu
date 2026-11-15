"use client";

import Link from "next/link";

export function MobileCompanion({
  chatOpen,
  onToggleChat,
  onOpenIndex,
  onReset,
}: {
  chatOpen: boolean;
  onToggleChat: () => void;
  onOpenIndex: () => void;
  onReset: () => void;
}) {
  return (
    <nav className="companion-bar md:hidden" aria-label="Campus companion">
      <button type="button" className="companion-item" data-active={!chatOpen} onClick={onReset}>
        <span className="companion-icon" aria-hidden>
          ◈
        </span>
        Map
      </button>
      <button type="button" className="companion-item" onClick={onOpenIndex}>
        <span className="companion-icon" aria-hidden>
          ☰
        </span>
        Rooms
      </button>
      <button type="button" className="companion-item" data-active={chatOpen} onClick={onToggleChat}>
        <span className="companion-icon" aria-hidden>
          ☕
        </span>
        Chat
      </button>
      <Link href="/directory" className="companion-item">
        <span className="companion-icon" aria-hidden>
          ✦
        </span>
        Aligs
      </Link>
      <Link href="/jobs" className="companion-item">
        <span className="companion-icon" aria-hidden>
          ▤
        </span>
        Quests
      </Link>
    </nav>
  );
}

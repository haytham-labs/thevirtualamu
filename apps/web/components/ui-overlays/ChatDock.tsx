"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage, PresenceUser, RealtimeStatus } from "@amu/shared";
import { roleLabel } from "@amu/shared";

const STATUS_LABEL: Record<RealtimeStatus, string> = {
  online: "live",
  connecting: "connecting…",
  offline: "offline",
  demo: "demo room",
};

export function ChatDock({
  open,
  zoneLabel,
  status,
  messages,
  note,
  nearby,
  onlineHere,
  onClose,
  onSend,
}: {
  open: boolean;
  zoneLabel: string;
  status: RealtimeStatus;
  messages: ChatMessage[];
  note: string | null;
  nearby: PresenceUser[];
  onlineHere: number;
  onClose: () => void;
  onSend: (body: string) => boolean;
}) {
  const logRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!open) return;
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open]);

  if (!open) return null;

  return (
    <section className="chat-dock hud-panel" aria-label={`Chat in ${zoneLabel}`}>
      <div className="flex items-center justify-between gap-2 border-b border-gold-300/15 px-3 py-2">
        <div className="min-w-0">
          <p className="hud-sub truncate">Chai table · {zoneLabel}</p>
          <p className="text-[11px] text-sand-300">
            <span
              className="mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle"
              style={{
                background:
                  status === "online" ? "#8fce7a" : status === "connecting" ? "#e8cf94" : "#c47a6a",
              }}
              aria-hidden
            />
            {STATUS_LABEL[status]} · {Math.max(onlineHere, 1)} in the room
          </p>
        </div>
        <button type="button" className="hud-btn" onClick={onClose} aria-label="Close chat">
          ✕
        </button>
      </div>

      <div className="px-3 pt-2">
        {nearby.length > 0 ? (
          <p className="rounded-lg border border-gold-300/20 bg-gold-300/10 px-2 py-1 text-[11px] text-sand-200">
            {nearby.length} Alig{nearby.length === 1 ? "" : "s"} within earshot —{" "}
            {nearby
              .slice(0, 3)
              .map((person) => person.name.split(" ")[0])
              .join(", ")}
            . Proximity audio arrives in Phase 3.
          </p>
        ) : null}
      </div>

      <div className="chat-log px-3 py-2" ref={logRef}>
        {messages.length === 0 ? (
          <p className="py-4 text-center text-[11px] text-sand-400">
            No messages in this room yet — say salaam to start it.
          </p>
        ) : null}
        {messages.map((message) => {
          const self = message.authorId === "you" || message.authorId.startsWith("guest-");
          return (
            <div key={message.id} className="chat-bubble" data-self={self}>
              <p className="chat-author">
                {message.authorName} · {roleLabel[message.authorRole]}
              </p>
              <p className="chat-text">{message.body}</p>
            </div>
          );
        })}
      </div>

      {note ? (
        <p className="px-3 pb-2 text-[10px] leading-snug text-sand-400">{note}</p>
      ) : null}

      <form
        className="flex items-center gap-2 border-t border-gold-300/15 p-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (onSend(draft)) setDraft("");
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Message {zoneLabel}
        </label>
        <input
          id="chat-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Say salaam…"
          maxLength={500}
          className="h-9 flex-1 rounded-lg border border-gold-300/20 bg-white/5 px-2.5 text-sm text-sand-100 placeholder:text-sand-400 focus:border-gold-400 focus:outline-none"
          autoComplete="off"
        />
        <button type="submit" className="hud-btn" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ChatMessage,
  PresenceUser,
  PublicProfile,
  RealtimeStatus,
} from "@amu/shared";
import { connectRealtime, realtimeUrl, type RealtimeSocket } from "./client";
import { seedMessages } from "./seed";

export interface UseRealtimeResult {
  status: RealtimeStatus;
  counts: Record<string, number>;
  messages: ChatMessage[];
  nearby: PresenceUser[];
  onlineHere: number;
  note: string | null;
  sendMessage: (body: string) => boolean;
  sendPosition: (x: number, y: number) => void;
}

/**
 * Zone-scoped realtime state. When `NEXT_PUBLIC_REALTIME_URL` is absent the
 * hook degrades to a local demo: seeded transcript, local echo, mock presence.
 * That keeps the whole product demoable on Vercel before the socket service
 * is deployed.
 */
export function useRealtime(
  zoneId: string,
  profile: PublicProfile | null,
): UseRealtimeResult {
  const url = realtimeUrl();
  const [status, setStatus] = useState<RealtimeStatus>(url ? "connecting" : "demo");
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Seeded transcripts are a demo crutch. With a live socket, an empty room is
  // an empty room — the server owns the conversation.
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    url ? [] : seedMessages(zoneId),
  );
  const [nearby, setNearby] = useState<PresenceUser[]>([]);
  const [note, setNote] = useState<string | null>(null);

  const socketRef = useRef<RealtimeSocket | null>(null);
  const zoneRef = useRef(zoneId);
  const profileRef = useRef<PublicProfile | null>(profile);
  const guestIdRef = useRef<string>("");

  if (!guestIdRef.current) {
    guestIdRef.current = `guest-${Math.random().toString(36).slice(2, 9)}`;
  }

  const effectiveProfile = useCallback((): PublicProfile => {
    return (
      profileRef.current ?? {
        id: guestIdRef.current,
        name: "Guest Alig",
        role: "student",
        avatarSeed: "guest",
      }
    );
  }, []);

  useEffect(() => {
    profileRef.current = profile;
    const socket = socketRef.current;
    if (socket?.connected && profile) {
      socket.emit("zone:join", { zoneId: zoneRef.current, profile });
    }
  }, [profile]);

  useEffect(() => {
    zoneRef.current = zoneId;
    setMessages(url ? [] : seedMessages(zoneId));
    setNearby([]);

    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit("zone:join", { zoneId, profile: effectiveProfile() });
    }
  }, [zoneId, effectiveProfile, url]);

  useEffect(() => {
    if (!url) {
      setStatus("demo");
      return;
    }

    const socket = connectRealtime(url);
    socketRef.current = socket;
    setStatus("connecting");

    const onConnect = () => {
      setStatus("online");
      socket.emit("zone:join", { zoneId: zoneRef.current, profile: effectiveProfile() });
    };
    const onDisconnect = () => setStatus("offline");
    const onConnectError = () => setStatus("offline");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("zone:counts", (next) => setCounts(next));
    socket.on("zone:state", (payload) => {
      setCounts((current) => ({ ...current, [payload.zoneId]: payload.count }));
    });
    socket.on("chat:new", (message) => {
      if (message.zoneId !== zoneRef.current) return;
      setMessages((current) => [...current.slice(-60), message]);
    });
    socket.on("proximity:update", (payload) => setNearby(payload.nearby));
    socket.on("system:notice", (payload) => setNote(payload.message));

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [url, effectiveProfile]);

  const sendMessage = useCallback(
    (body: string) => {
      const text = body.trim();
      if (!text) return false;

      const socket = socketRef.current;
      if (socket?.connected) {
        socket.emit("chat:send", { zoneId: zoneRef.current, body: text });
        return true;
      }

      const author = effectiveProfile();
      setMessages((current) => [
        ...current.slice(-60),
        {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          zoneId: zoneRef.current,
          authorId: author.id,
          authorName: author.name,
          authorRole: author.role,
          body: text,
          createdAt: Date.now(),
        },
      ]);
      setNote("Local demo room — deploy the realtime service to chat with other Aligs.");
      return true;
    },
    [effectiveProfile],
  );

  const sendPosition = useCallback((x: number, y: number) => {
    socketRef.current?.emit("avatar:move", { x, y });
  }, []);

  return {
    status,
    counts,
    messages,
    nearby,
    onlineHere: counts[zoneId] ?? 0,
    note,
    sendMessage,
    sendPosition,
  };
}

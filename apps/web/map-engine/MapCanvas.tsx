"use client";

import { useEffect, useRef, useState } from "react";
import type { Game } from "phaser";
import type { AvatarConfig } from "@amu/config";
import { mapBridge } from "./bridge";

export interface MapCanvasProps {
  displayName: string;
  avatar: AvatarConfig;
  hallColor: string;
  onReady?: () => void;
}

/**
 * React boundary for the engine. Phaser is imported only inside the effect, so
 * the server never sees `window`, and the map chunk stays out of first paint.
 */
export function MapCanvas({ displayName, avatar, hallColor, onReady }: MapCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let disposed = false;
    let game: Game | null = null;

    const boot = async () => {
      try {
        const [{ createGame }] = await Promise.all([import("./createGame")]);
        if (disposed || !hostRef.current) return;

        game = createGame(hostRef.current, { displayName, avatar, hallColor });
        gameRef.current = game;

        if (disposed) {
          game.destroy(true);
          return;
        }

        const unsubscribe = mapBridge.on("ready", () => {
          setStatus("ready");
          onReady?.();
          unsubscribe();
        });

        // Safety net: if WebGL fails silently, still reveal the UI.
        window.setTimeout(() => {
          if (!disposed) setStatus((current) => (current === "loading" ? "ready" : current));
        }, 6000);
      } catch (error) {
        console.error("[map-engine] Failed to boot campus", error);
        if (!disposed) setStatus("error");
      }
    };

    void boot();

    return () => {
      disposed = true;
      game?.destroy(true);
      gameRef.current = null;
    };
    // Boot once. Avatar/profile updates flow through mapBridge commands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="campus-map" aria-label="Interactive campus map">
      <div ref={hostRef} className="absolute inset-0" />
      {status !== "ready" ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="hud-panel px-5 py-4 text-center">
            {status === "loading" ? (
              <>
                <p className="hud-sub">The Virtual AMU</p>
                <p className="mt-1 font-display text-lg text-sand-100">
                  Unrolling the campus…
                </p>
                <p className="mt-1 text-xs text-sand-300">
                  Drawing sandstone, arches and lawns.
                </p>
              </>
            ) : (
              <>
                <p className="hud-sub">Map unavailable</p>
                <p className="mt-1 font-display text-lg text-sand-100">
                  Your browser blocked the canvas
                </p>
                <p className="mt-1 max-w-xs text-xs text-sand-300">
                  The directory, quests and events still work. Try a different
                  browser or enable hardware acceleration.
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

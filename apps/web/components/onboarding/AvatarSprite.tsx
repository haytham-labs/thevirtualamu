"use client";

import { useMemo } from "react";
import type { AvatarConfig } from "@amu/config";
import { avatarSvgMarkup } from "@/lib/avatar-art";

export interface AvatarSpriteProps {
  config: AvatarConfig;
  className?: string;
  title?: string;
  /** Render just the head, framed for the face picker. */
  headOnly?: boolean;
}

/**
 * The avatar you see in the customiser. It renders the same SVG string that
 * the Phaser scene rasterises, so the preview and the map can never drift
 * apart. `display: contents` keeps the wrapper from affecting layout, and the
 * className goes straight onto the `<svg>` so Tailwind sizing still works.
 */
export function AvatarSprite({ config, className, title, headOnly }: AvatarSpriteProps) {
  const markup = useMemo(
    () => avatarSvgMarkup(config, { title: title ?? "Alig avatar", className, headOnly }),
    [config, className, title, headOnly],
  );

  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />;
}

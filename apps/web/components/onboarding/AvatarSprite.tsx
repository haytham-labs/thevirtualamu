"use client";

import { AVATAR_BOX, AVATAR_GEOMETRY } from "@amu/config";
import type { AvatarConfig } from "@amu/config";

const G = AVATAR_GEOMETRY;

export interface AvatarSpriteProps {
  config: AvatarConfig;
  className?: string;
  title?: string;
}

/**
 * SVG twin of the Phaser avatar. Same geometry constants, same layer order —
 * so the customiser preview is pixel-consistent with the map.
 */
export function AvatarSprite({ config, className, title }: AvatarSpriteProps) {
  const capColour = config.sherwani === "#141414" ? "#241f2b" : config.sherwani;

  return (
    <svg
      viewBox={`0 0 ${AVATAR_BOX.width} ${AVATAR_BOX.height}`}
      className={className}
      role="img"
      aria-label={title ?? "Alig avatar"}
    >
      {/* shadow */}
      <ellipse
        cx={G.shadow.cx}
        cy={G.shadow.cy}
        rx={G.shadow.rx}
        ry={G.shadow.ry}
        fill="rgba(56,25,22,0.22)"
      />

      {/* pajama */}
      <rect
        x={G.pajama.x}
        y={G.pajama.y}
        width={G.pajama.w}
        height={G.pajama.h}
        rx={G.pajama.rx}
        fill={config.pajama}
      />
      <rect x={58} y={G.pajama.y + 6} width={2} height={G.pajama.h - 6} fill="rgba(0,0,0,0.08)" />

      {/* arms */}
      <rect
        x={G.armLeft.x}
        y={G.armLeft.y}
        width={G.armLeft.w}
        height={G.armLeft.h}
        rx={G.armLeft.rx}
        fill={config.sherwani}
      />
      <rect
        x={G.armRight.x}
        y={G.armRight.y}
        width={G.armRight.w}
        height={G.armRight.h}
        rx={G.armRight.rx}
        fill={config.sherwani}
      />
      <rect
        x={G.armRight.x + 6}
        y={G.armRight.y}
        width={G.armRight.w - 6}
        height={G.armRight.h}
        rx={G.armRight.rx}
        fill="rgba(0,0,0,0.12)"
      />

      {/* torso */}
      <rect
        x={G.torso.x}
        y={G.torso.y}
        width={G.torso.w}
        height={G.torso.h}
        rx={G.torso.rx}
        fill={config.sherwani}
      />
      <rect x={59} y={G.torso.y + 6} width={2} height={G.torso.h - 6} fill="rgba(255,255,255,0.12)" />
      <rect x={53} y={G.torso.y - 1} width={14} height={4} rx={2} fill={config.accent} opacity={0.7} />

      {/* stole */}
      {config.stole ? (
        <>
          <rect
            x={G.stoleLeft.x}
            y={G.stoleLeft.y}
            width={G.stoleLeft.w}
            height={G.stoleLeft.h}
            rx={G.stoleLeft.rx}
            fill={config.accent}
            opacity={0.92}
          />
          <rect
            x={G.stoleRight.x}
            y={G.stoleRight.y}
            width={G.stoleRight.w}
            height={G.stoleRight.h}
            rx={G.stoleRight.rx}
            fill={config.accent}
            opacity={0.92}
          />
        </>
      ) : null}

      {/* neck + head */}
      <rect
        x={G.neck.x}
        y={G.neck.y}
        width={G.neck.w}
        height={G.neck.h}
        rx={G.neck.rx}
        fill={config.skin}
      />
      <circle cx={G.head.cx} cy={G.head.cy} r={G.head.r} fill={config.skin} />

      {/* hair + beard */}
      <ellipse
        cx={G.head.cx}
        cy={G.head.cy - 8}
        rx={G.head.r * 0.95}
        ry={G.head.r * 0.48}
        fill={config.hair}
      />
      <ellipse
        cx={G.head.cx}
        cy={G.head.cy + 13}
        rx={G.head.r * 0.58}
        ry={G.head.r * 0.27}
        fill={config.hair}
        opacity={0.9}
      />

      {/* spectacles */}
      {config.spectacles ? (
        <g stroke="#1d1512" strokeWidth={1.6} fill="none" opacity={0.85}>
          <rect
            x={G.glassesLeft.x}
            y={G.glassesLeft.y}
            width={G.glassesLeft.w}
            height={G.glassesLeft.h}
            rx={G.glassesLeft.rx}
          />
          <rect
            x={G.glassesRight.x}
            y={G.glassesRight.y}
            width={G.glassesRight.w}
            height={G.glassesRight.h}
            rx={G.glassesRight.rx}
          />
          <line
            x1={G.glassesLeft.x + G.glassesLeft.w}
            y1={G.glassesLeft.y + G.glassesLeft.h / 2}
            x2={G.glassesRight.x}
            y2={G.glassesRight.y + G.glassesRight.h / 2}
          />
        </g>
      ) : null}

      {/* caps */}
      {config.cap === "amu-cap" ? (
        <>
          <rect
            x={G.cap.x}
            y={G.cap.y}
            width={G.cap.w}
            height={G.cap.h}
            rx={G.cap.rx}
            fill={capColour}
          />
          <rect
            x={G.capBrim.x}
            y={G.capBrim.y}
            width={G.capBrim.w}
            height={G.capBrim.h}
            rx={G.capBrim.rx}
            fill={config.accent}
            opacity={0.85}
          />
        </>
      ) : null}

      {config.cap === "grad-cap" ? (
        <>
          <rect x={G.gradTop.x} y={G.gradTop.y} width={G.gradTop.w} height={G.gradTop.h} fill="#16121a" />
          <rect
            x={G.gradBoard.x}
            y={G.gradBoard.y}
            width={G.gradBoard.w}
            height={G.gradBoard.h}
            fill="#16121a"
          />
          <line
            x1={G.gradBoard.x + G.gradBoard.w - 4}
            y1={G.gradBoard.y + 2}
            x2={G.gradBoard.x + G.gradBoard.w - 2}
            y2={G.gradBoard.y + 14}
            stroke={config.accent}
            strokeWidth={1.4}
          />
        </>
      ) : null}

      {config.cap === "turban" ? (
        <>
          <ellipse cx={G.turban.cx} cy={G.turban.cy} rx={G.turban.rx} ry={G.turban.ry} fill={config.accent} opacity={0.95} />
          <ellipse
            cx={G.turban.cx - 5}
            cy={G.turban.cy - 3}
            rx={G.turban.rx * 0.55}
            ry={G.turban.ry * 0.35}
            fill="#ffffff"
            opacity={0.16}
          />
        </>
      ) : null}

      {/* department pin */}
      {config.pin !== "none" ? (
        <>
          <circle cx={G.pin.cx} cy={G.pin.cy} r={G.pin.r} fill={config.accent} />
          <circle cx={G.pin.cx} cy={G.pin.cy} r={G.pin.r * 0.4} fill="#1d1512" />
        </>
      ) : null}
    </svg>
  );
}

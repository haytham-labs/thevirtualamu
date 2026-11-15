import * as Phaser from "phaser";
import { AVATAR_BOX, AVATAR_GEOMETRY } from "@amu/config";
import type { AvatarConfig } from "@amu/config";
import { AVATAR } from "../theme";

export interface AvatarActor {
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Container;
  nameplate: Phaser.GameObjects.Text;
}

const hex = (value: string) => Phaser.Display.Color.HexStringToColor(value).color;

/**
 * Shares geometry with the React customiser (see AVATAR_GEOMETRY), so the
 * avatar you design in onboarding is exactly the one walking the map.
 */
export function createAvatar(
  scene: Phaser.Scene,
  config: AvatarConfig,
  name: string,
): AvatarActor {
  const root = scene.add.container(0, 0);
  const sprite = scene.add.container(0, 0);
  const g = scene.add.graphics();
  const s = AVATAR.scale;

  const X = (v: number) => (v - AVATAR_BOX.width / 2) * s;
  const Y = (v: number) => (v - AVATAR_BOX.height) * s;

  const shadow = AVATAR_GEOMETRY.shadow;
  const pajama = AVATAR_GEOMETRY.pajama;
  const torso = AVATAR_GEOMETRY.torso;
  const armLeft = AVATAR_GEOMETRY.armLeft;
  const armRight = AVATAR_GEOMETRY.armRight;
  const neck = AVATAR_GEOMETRY.neck;
  const head = AVATAR_GEOMETRY.head;
  const cap = AVATAR_GEOMETRY.cap;
  const brim = AVATAR_GEOMETRY.capBrim;
  const turban = AVATAR_GEOMETRY.turban;
  const gradBoard = AVATAR_GEOMETRY.gradBoard;
  const gradTop = AVATAR_GEOMETRY.gradTop;
  const stoleLeft = AVATAR_GEOMETRY.stoleLeft;
  const stoleRight = AVATAR_GEOMETRY.stoleRight;
  const pin = AVATAR_GEOMETRY.pin;
  const glassesL = AVATAR_GEOMETRY.glassesLeft;
  const glassesR = AVATAR_GEOMETRY.glassesRight;
  const glassesBridge = AVATAR_GEOMETRY.glassesBridge;

  // Shadow
  g.fillStyle(0x000000, 0.32);
  g.fillEllipse(X(shadow.cx), Y(shadow.cy), shadow.rx * 2 * s, shadow.ry * 2 * s);

  // Pajama
  g.fillStyle(hex(config.pajama), 1);
  g.fillRoundedRect(X(pajama.x), Y(pajama.y), pajama.w * s, pajama.h * s, pajama.rx * s);
  g.fillStyle(0x000000, 0.08);
  g.fillRect(X(58), Y(pajama.y + 6), 2 * s, pajama.h * s - 6 * s);

  // Arms
  g.fillStyle(hex(config.sherwani), 1);
  g.fillRoundedRect(X(armLeft.x), Y(armLeft.y), armLeft.w * s, armLeft.h * s, armLeft.rx * s);
  g.fillRoundedRect(X(armRight.x), Y(armRight.y), armRight.w * s, armRight.h * s, armRight.rx * s);
  g.fillStyle(0x000000, 0.12);
  g.fillRoundedRect(
    X(armRight.x + 6),
    Y(armRight.y),
    (armRight.w - 6) * s,
    armRight.h * s,
    armRight.rx * s,
  );

  // Torso
  g.fillStyle(hex(config.sherwani), 1);
  g.fillRoundedRect(X(torso.x), Y(torso.y), torso.w * s, torso.h * s, torso.rx * s);

  // Sherwani placket + collar
  g.fillStyle(0xffffff, 0.12);
  g.fillRect(X(59), Y(torso.y + 6), 2 * s, torso.h * s - 6 * s);
  g.fillStyle(hex(config.accent), 0.7);
  g.fillRoundedRect(X(53), Y(torso.y - 1), 14 * s, 4 * s, 2 * s);

  // Stole
  if (config.stole) {
    g.fillStyle(hex(config.accent), 0.92);
    g.fillRoundedRect(
      X(stoleLeft.x),
      Y(stoleLeft.y),
      stoleLeft.w * s,
      stoleLeft.h * s,
      stoleLeft.rx * s,
    );
    g.fillRoundedRect(
      X(stoleRight.x),
      Y(stoleRight.y),
      stoleRight.w * s,
      stoleRight.h * s,
      stoleRight.rx * s,
    );
  }

  // Neck + head
  g.fillStyle(hex(config.skin), 1);
  g.fillRoundedRect(X(neck.x), Y(neck.y), neck.w * s, neck.h * s, neck.rx * s);
  g.fillCircle(X(head.cx), Y(head.cy), head.r * s);

  // Hair / beard
  g.fillStyle(hex(config.hair), 1);
  g.fillEllipse(X(head.cx), Y(head.cy - 8), head.r * 1.9 * s, head.r * 0.95 * s);
  g.fillStyle(hex(config.hair), 0.9);
  g.fillEllipse(X(head.cx), Y(head.cy + 13), head.r * 1.15 * s, head.r * 0.55 * s);

  // Spectacles
  if (config.spectacles) {
    g.lineStyle(1.6 * s, 0x1d1512, 0.85);
    g.strokeRoundedRect(X(glassesL.x), Y(glassesL.y), glassesL.w * s, glassesL.h * s, glassesL.rx * s);
    g.strokeRoundedRect(X(glassesR.x), Y(glassesR.y), glassesR.w * s, glassesR.h * s, glassesR.rx * s);
    g.lineBetween(
      X(glassesL.x + glassesL.w),
      Y(glassesL.y + glassesL.h / 2),
      X(glassesR.x),
      Y(glassesR.y + glassesR.h / 2),
    );
  }

  // Cap
  if (config.cap === "amu-cap") {
    g.fillStyle(hex(config.sherwani === "#141414" ? "#241f2b" : config.sherwani), 1);
    g.fillRoundedRect(X(cap.x), Y(cap.y), cap.w * s, cap.h * s, cap.rx * s);
    g.fillStyle(hex(config.accent), 0.85);
    g.fillRoundedRect(X(brim.x), Y(brim.y), brim.w * s, brim.h * s, brim.rx * s);
  } else if (config.cap === "grad-cap") {
    g.fillStyle(0x16121a, 1);
    g.fillRect(X(gradTop.x), Y(gradTop.y), gradTop.w * s, gradTop.h * s);
    g.fillRoundedRect(X(gradBoard.x), Y(gradBoard.y), gradBoard.w * s, gradBoard.h * s, 1);
    g.lineStyle(1.4 * s, hex(config.accent), 1);
    g.lineBetween(
      X(gradBoard.x + gradBoard.w - 4),
      Y(gradBoard.y + 2),
      X(gradBoard.x + gradBoard.w - 2),
      Y(gradBoard.y + 14),
    );
  } else if (config.cap === "turban") {
    g.fillStyle(hex(config.accent), 0.95);
    g.fillEllipse(X(turban.cx), Y(turban.cy), turban.rx * 2 * s, turban.ry * 2 * s);
    g.fillStyle(0xffffff, 0.16);
    g.fillEllipse(X(turban.cx - 5), Y(turban.cy - 3), turban.rx * 1.1 * s, turban.ry * 0.7 * s);
  }

  // Department pin
  if (config.pin !== "none") {
    g.fillStyle(hex(config.accent), 1);
    g.fillCircle(X(pin.cx), Y(pin.cy), pin.r * s);
    g.fillStyle(0x1d1512, 1);
    g.fillCircle(X(pin.cx), Y(pin.cy), pin.r * 0.4 * s);
  }

  sprite.add(g);
  root.add(sprite);

  const nameplate = scene.add
    .text(0, Y(4) - 4, name.split(" ")[0] ?? "Alig", {
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: "10px",
      fontStyle: "600",
      color: "#f7ecdd",
      backgroundColor: "rgba(24,19,16,0.62)",
      padding: { x: 5, y: 2 },
    })
    .setOrigin(0.5, 1)
    .setResolution(2);
  root.add(nameplate);

  return { root, sprite, nameplate };
}

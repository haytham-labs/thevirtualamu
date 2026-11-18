import * as Phaser from "phaser";
import type { AvatarConfig } from "@amu/config";
import { avatarDataUri } from "../../lib/avatar-art";
import { AVATAR } from "../theme";

export interface AvatarActor {
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Container;
  nameplate: Phaser.GameObjects.Text;
  hint: Phaser.GameObjects.Text;
  dismissHint: (immediate?: boolean) => void;
}

const PLACEHOLDER_KEY = "__amu-avatar-placeholder";

function hash(value: string): string {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Rasterise the shared avatar SVG into a Phaser texture.
 *
 * The same markup backs the onboarding preview, so the sprite on the map is
 * literally the same drawing: same head, same collar, same stole. Every part
 * is drawn from the config — there are no image assets to fetch — so the
 * texture can be built synchronously and cached per configuration. A 1×1
 * placeholder keeps the actor usable for the frame or two before the SVG
 * decodes.
 */
function applyAvatarTexture(
  scene: Phaser.Scene,
  image: Phaser.GameObjects.Image,
  config: AvatarConfig,
): void {
  const uri = avatarDataUri(config);
  const key = `amu-avatar-${hash(uri)}`;

  if (scene.textures.exists(key)) {
    image.setTexture(key);
    return;
  }

  const svg = new Image();
  svg.onload = () => {
    try {
      if (!scene.textures.exists(key)) {
        scene.textures.addImage(key, svg);
      }
      if (image.active) {
        image.setTexture(key);
      }
    } catch {
      // Scene shut down while the SVG was decoding.
    }
  };
  svg.src = uri;
}

/**
 * The player (and any visiting Alig) on the campus map.
 *
 * Geometry lives in `lib/avatar-art.ts` and is shared with the React
 * customiser, so there is only one drawing to maintain.
 */
export function createAvatar(
  scene: Phaser.Scene,
  config: AvatarConfig,
  name: string,
): AvatarActor {
  const root = scene.add.container(0, 0);
  const sprite = scene.add.container(0, 0);

  if (!scene.textures.exists(PLACEHOLDER_KEY)) {
    scene.textures.createCanvas(PLACEHOLDER_KEY, 1, 1);
  }

  // Your own Alig is the only actor on the map. There is deliberately no
  // ground ring or halo: the pointer is the "you" nameplate and its walk
  // hint, which read cleanly over both grass and the pale sandstone paths.

  // The art leaves a little breathing room below the shoes; 0.95 puts the
  // soles — not the viewbox edge — on the ground point.
  const image = scene.add
    .image(0, 0, PLACEHOLDER_KEY)
    .setOrigin(0.5, 0.95)
    .setScale(AVATAR.scale);

  applyAvatarTexture(scene, image, config);

  sprite.add(image);
  root.add(sprite);

  // Keep the plate just above the hat, whatever the sprite scale is.
  const headTop = -160 * AVATAR.scale * 0.95;
  const nameplate = scene.add
    .text(0, headTop - 7, name.split(" ")[0] ?? "Alig", {
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: "16px",
      fontStyle: "700",
      color: "#2a1d12",
      backgroundColor: "#e8cf94",
      padding: { x: 7, y: 3 },
    })
    .setOrigin(0.5, 1)
    .setResolution(2);

  // A first-run cue that the figure is yours to walk around, not scenery.
  // It disappears the moment the player first touches the map.
  const hint = scene.add
    .text(0, 0, "Tap the ground to walk", {
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: "11px",
      fontStyle: "600",
      color: "#f6e8c6",
      backgroundColor: "rgba(24, 17, 10, 0.78)",
      padding: { x: 6, y: 2.5 },
    })
    .setOrigin(0.5, 1)
    .setResolution(2);

  // Building labels sit at 90 000 + depth, so the "this is you" plate lives in
  // its own container above them and follows the avatar each step. Inside the
  // root it would be hidden behind the very label it overlaps.
  const label = scene.add.container(0, 0, [nameplate, hint]).setDepth(100_000);

  const syncLabel = () => {
    const zoom = scene.cameras.main.zoom || 1;
    // Counter-scale the text so the name stays the same size on screen:
    // at the wide overview zoom the sprite shrinks to a few dozen pixels and
    // a world-sized plate would be unreadable.
    const scale = 1 / zoom;
    nameplate.setScale(scale);
    hint.setScale(scale);
    hint.setY(nameplate.y - nameplate.displayHeight - 3 * scale);
    label.setPosition(root.x, root.y);
  };
  syncLabel();
  scene.events.on(Phaser.Scenes.Events.UPDATE, syncLabel);

  let hintVisible = true;
  const dismissHint = (immediate = false) => {
    if (!hintVisible) return;
    hintVisible = false;
    if (immediate) {
      hint.setVisible(false);
      return;
    }
    scene.tweens.add({
      targets: hint,
      alpha: 0,
      duration: 240,
      ease: "Sine.easeOut",
      onComplete: () => {
        if (hint.active) hint.setVisible(false);
      },
    });
  };

  root.once(Phaser.GameObjects.Events.DESTROY, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, syncLabel);
    scene.tweens.killTweensOf(hint);
    label.destroy(true);
  });

  return { root, sprite, nameplate, hint, dismissHint };
}

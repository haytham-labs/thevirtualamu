import * as Phaser from "phaser";
import type { AvatarConfig } from "@amu/config";
import { avatarDataUri } from "../../lib/avatar-art";
import { AVATAR } from "../theme";

export interface AvatarActor {
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Container;
  nameplate: Phaser.GameObjects.Text;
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

  // The art leaves a little breathing room below the shoes; 0.95 puts the
  // soles — not the viewbox edge — on the ground point.
  const image = scene.add
    .image(0, 0, PLACEHOLDER_KEY)
    .setOrigin(0.5, 0.95)
    .setScale(AVATAR.scale);

  applyAvatarTexture(scene, image, config);

  sprite.add(image);
  root.add(sprite);

  const nameplate = scene.add
    .text(0, -96, name.split(" ")[0] ?? "Alig", {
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

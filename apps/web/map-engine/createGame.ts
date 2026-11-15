import * as Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { CampusScene } from "./scenes/CampusScene";
import type { CampusOptions } from "./types";

/**
 * The only place that constructs a Phaser instance. Kept in its own module so
 * `MapCanvas` can import it lazily and keep Phaser out of the server bundle.
 */
export function createGame(parent: HTMLElement, options: CampusOptions): Phaser.Game {
  const width = parent.clientWidth || 960;
  const height = parent.clientHeight || 640;

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width,
    height,
    backgroundColor: "#141b11",
    banner: false,
    audio: { noAudio: true },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      roundPixels: false,
      powerPreference: "high-performance",
    },
    input: {
      mouse: { preventDefaultWheel: true },
    },
    callbacks: {
      preBoot: (game) => {
        game.registry.set("amu:options", options);
      },
    },
    scene: [BootScene, CampusScene],
  });
}

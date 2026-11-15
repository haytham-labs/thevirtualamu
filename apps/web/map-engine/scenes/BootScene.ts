import * as Phaser from "phaser";
import type { CampusOptions } from "../types";

/** Asset seam. Phase 1 draws everything procedurally; later phases can load
 *  tile atlases, ambient audio and event overlays here without touching scenes. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    // Intentionally empty: no binary assets required for the MVP.
  }

  create() {
    const options = this.registry.get("amu:options") as CampusOptions | undefined;
    if (!options) {
      console.warn("[map-engine] Missing campus options");
      return;
    }
    this.scene.start("CampusScene", options);
  }
}

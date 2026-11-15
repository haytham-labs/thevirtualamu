import type { AvatarConfig } from "@amu/config";

/** Options passed from React → Phaser once, at boot. */
export interface CampusOptions {
  displayName: string;
  avatar: AvatarConfig;
  hallColor: string;
}

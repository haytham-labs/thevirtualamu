import * as Phaser from "phaser";
import {
  CAMPUS_META,
  GRID,
  LANDMARKS,
  SECRET_NODES,
  getLandmark,
  zoneAt,
} from "@amu/config";
import type { AvatarConfig, Landmark } from "@amu/config";
import { CAMERA } from "../theme";
import { mapBridge } from "../bridge";
import { footprintExtents, isoToScreen, screenToIso } from "../iso";
import {
  drawAllTrees,
  drawCampusBuildings,
  drawGround,
  drawMapLabels,
} from "../render/ground";
import { drawBuilding, type BuildingHandles } from "../render/building";
import { createAvatar, type AvatarActor } from "../actors/avatar";
import type { CampusOptions } from "../types";

const SCENE_KEY = "CampusScene";

/** Stand just outside the southern edge of a footprint — "at the door". */
function doorPoint(landmark: Landmark): { x: number; y: number } {
  return {
    x: Phaser.Math.Clamp(landmark.position.x, 1, GRID.width - 1),
    // Stop just inside the zone padding (0.6 tiles), not a full tile past the
    // wall — otherwise a nearby building's footprint can capture the HUD zone.
    y: Phaser.Math.Clamp(
      landmark.position.y + landmark.footprint.h / 2 + 0.4,
      1,
      GRID.height - 1,
    ),
  };
}

export class CampusScene extends Phaser.Scene {
  private options!: CampusOptions;
  private avatar!: AvatarActor;
  private buildings = new Map<string, BuildingHandles>();
  private currentZone: string | null = null;
  private walkPoint = { gx: 16, gy: 21 };
  private bobPhase = 0;
  private suppressDeselect = false;
  private lastHover: string | null = null;
  private drag = { active: false, moved: 0, x: 0, y: 0 };
  private introPlayed = false;
  private secretMarkers = new Map<
    string,
    { container: Phaser.GameObjects.Container; glyph: Phaser.GameObjects.Text }
  >();
  private foundTreasures = new Set<string>();
  private nearTreasureId: string | null = null;
  private hintDismissed = false;

  constructor() {
    super(SCENE_KEY);
  }

  init(data: CampusOptions) {
    this.options = data;
  }

  create() {
    drawGround(this);
    drawCampusBuildings(this);
    drawAllTrees(this);
    drawMapLabels(this);

    let index = 0;
    for (const landmark of LANDMARKS) {
      const handles = drawBuilding(this, landmark, index);
      index += 1;
      this.buildings.set(landmark.id, handles);
      this.wireBuilding(handles);
    }

    this.createSecretMarkers();

    const spawn = doorPoint(
      getLandmark(CAMPUS_META.defaultSpawnZone) ??
        getLandmark("bab-e-syed") ??
        LANDMARKS[0],
    );
    this.walkPoint = { gx: spawn.x, gy: spawn.y };
    const spawnScreen = isoToScreen(spawn.x, spawn.y);

    this.avatar = createAvatar(
      this,
      this.options.avatar,
      this.options.displayName || "Alig",
    );
    this.avatar.root.setPosition(spawnScreen.x, spawnScreen.y).setDepth(spawnScreen.y + 2);

    this.setupCamera(spawnScreen);
    this.setupInput();
    this.registerCommands();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const command of [
        "focus",
        "travel",
        "reset",
        "zoom-in",
        "zoom-out",
        "avatar",
        "treasures",
      ] as const) {
        mapBridge.unregisterCommand(command);
      }
      this.tweens.killAll();
    });

    this.updateZone(true);
    mapBridge.emit("moved", { x: spawn.x, y: spawn.y });
    mapBridge.emit("ready", { landmarkCount: LANDMARKS.length });

    this.time.delayedCall(500, () => this.playIntro());
  }

  // ── Camera ──────────────────────────────────────────────────
  private worldBounds() {
    const corners = [
      isoToScreen(0, 0),
      isoToScreen(GRID.width, 0),
      isoToScreen(0, GRID.height),
      isoToScreen(GRID.width, GRID.height),
    ];
    const xs = corners.map((p) => p.x);
    const ys = corners.map((p) => p.y);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
  }

  private fitZoom(): number {
    const b = this.contentBounds();
    return Math.min(
      this.scale.width / (b.maxX - b.minX + 260),
      this.scale.height / (b.maxY - b.minY + 260),
    );
  }

  /** Bounds of the actual campus content, not the wider city backdrop. */
  private contentBounds() {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const landmark of LANDMARKS) {
      const s = isoToScreen(landmark.position.x, landmark.position.y);
      const { halfW, halfH } = footprintExtents(
        landmark.footprint.w,
        landmark.footprint.h,
      );
      minX = Math.min(minX, s.x - halfW);
      maxX = Math.max(maxX, s.x + halfW);
      minY = Math.min(minY, s.y - halfH - landmark.style.height);
      maxY = Math.max(maxY, s.y + halfH);
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
    };
  }

  private overviewZoom(): number {
    const fit = this.fitZoom();
    // Below this the whole campus becomes an unreadable speck — especially on
    // phones, where a readable crop beats a perfect but tiny fit.
    const minReadable = this.scale.width < 700 ? 0.24 : 0.3;
    return Phaser.Math.Clamp(Math.max(fit, minReadable), CAMERA.minZoom, 0.46);
  }

  private setupCamera(spawn: { x: number; y: number }) {
    const cam = this.cameras.main;
    const b = this.worldBounds();
    cam.setBounds(b.minX - 320, b.minY - 320, b.maxX - b.minX + 640, b.maxY - b.minY + 640);
    const startZoom = this.scale.width < 700 ? 0.58 : 0.46;
    cam.setZoom(startZoom);
    cam.centerOn(spawn.x, spawn.y - 80);
    cam.setBackgroundColor("#141b11");
  }

  private playIntro() {
    if (this.introPlayed) return;
    this.introPlayed = true;
    const cam = this.cameras.main;
    const core = isoToScreen(24, 48);
    const targetZoom = this.scale.width < 700 ? 0.52 : 0.5;
    cam.pan(core.x, core.y, 1500, "Sine.easeInOut");
    cam.zoomTo(targetZoom, 1500, "Sine.easeInOut");
  }

  update() {
    this.updateTreasureProximity();

    const cam = this.cameras.main;
    const zoom = cam.zoom;
    const view = cam.worldView;
    const inspectId = this.lastHover ?? this.currentZone;

    // Secret markers keep a readable size while zooming, like the labels.
    const markerScale = Phaser.Math.Clamp(0.95 / zoom, 1, 2.4);
    for (const marker of this.secretMarkers.values()) {
      marker.container.setScale(markerScale);
    }

    interface LabelBox {
      handles: BuildingHandles;
      x: number;
      y: number;
      w: number;
      h: number;
      scale: number;
      priority: number;
    }

    const candidates: LabelBox[] = [];
    for (const handles of this.buildings.values()) {
      const inspected = handles.landmark.id === inspectId;
      const buildingInView =
        handles.screen.x > view.x - 160 &&
        handles.screen.x < view.right + 160 &&
        handles.screen.y > view.y - 220 &&
        handles.screen.y < view.bottom + 160;
      const visible = inspected || (zoom >= 0.28 && buildingInView);
      if (!visible) {
        handles.label.setVisible(false);
        continue;
      }

      const scale = Phaser.Math.Clamp(0.95 / zoom, 1, 3.6);
      // Labels sit on the roof centre. Keep them inside the viewport and clear
      // of the in-canvas HUD strips — if a name would be clipped, hide it
      // rather than pinning it to the edge.
      const halfLabelW = (handles.label.width * scale) / 2;
      const labelH = handles.label.height * scale;
      const halfLabelH = labelH / 2;
      const topInset = 64 / zoom;
      const bottomInset = 80 / zoom;
      const sideInset = 8 / zoom;
      const naturalX = handles.labelAnchor.x;
      const naturalY = handles.labelAnchor.y;
      const fits =
        naturalX - halfLabelW > view.x + sideInset &&
        naturalX + halfLabelW < view.right - sideInset &&
        naturalY - halfLabelH > view.y + topInset &&
        naturalY + halfLabelH < view.bottom - bottomInset;
      if (!inspected && !fits) {
        handles.label.setVisible(false);
        continue;
      }
      const x = Phaser.Math.Clamp(
        naturalX,
        view.x + halfLabelW + sideInset,
        view.right - halfLabelW - sideInset,
      );
      const y = Phaser.Math.Clamp(
        naturalY,
        view.y + topInset + halfLabelH,
        view.bottom - bottomInset - halfLabelH,
      );
      const area =
        handles.landmark.footprint.w * handles.landmark.footprint.h;
      candidates.push({
        handles,
        x,
        y,
        w: halfLabelW * 2,
        h: labelH,
        scale,
        priority: inspected
          ? 1e6
          : area + (handles.landmark.parentId ? 0 : 3) + (handles.landmark.kind === "gate" ? 60 : 0),
      });
    }

    // Greedy de-clutter: the biggest / selected names win, and smaller halls
    // that would collide with them step aside instead of overprinting.
    candidates.sort((a, b) => b.priority - a.priority);
    const placed: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const pad = 3 / zoom;
    for (const c of candidates) {
      const x1 = c.x - c.w / 2;
      const x2 = c.x + c.w / 2;
      const y1 = c.y - c.h / 2;
      const y2 = c.y + c.h / 2;
      const collides = placed.some(
        (p) => x1 < p.x2 + pad && x2 > p.x1 - pad && y1 < p.y2 + pad && y2 > p.y1 - pad,
      );
      if (collides) {
        c.handles.label.setVisible(false);
        continue;
      }
      placed.push({ x1, y1, x2, y2 });
      c.handles.label.setVisible(true).setScale(c.scale);
      c.handles.label.setPosition(c.x, c.y);
    }
  }

  private zoomBy(delta: number) {
    const cam = this.cameras.main;
    cam.panEffect.reset();
    cam.setZoom(Phaser.Math.Clamp(cam.zoom + delta, CAMERA.minZoom, CAMERA.maxZoom));
  }

  // ── Input ───────────────────────────────────────────────────
  private dismissWalkHint() {
    if (this.hintDismissed) return;
    this.hintDismissed = true;
    this.avatar.dismissHint();
  }

  /**
   * A plain tap anywhere on the campus walks there. Buildings and treasure
   * markers stop propagation first, so those clicks still open the panel or
   * hop to the marker instead of also walking.
   */
  private walkToPointer(pointer: Phaser.Input.Pointer) {
    const target = screenToIso(pointer.worldX, pointer.worldY);
    const outside = Math.max(
      0,
      -target.x,
      -target.y,
      target.x - GRID.width,
      target.y - GRID.height,
    );
    if (outside > 3) return;

    this.walkTo({
      x: Phaser.Math.Clamp(target.x, 1, GRID.width - 1),
      y: Phaser.Math.Clamp(target.y, 1, GRID.height - 1),
    });
  }

  private setupInput() {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.dismissWalkHint();
      this.drag = { active: true, moved: 0, x: pointer.x, y: pointer.y };
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!this.drag.active || !pointer.isDown) return;
      const dx = pointer.x - this.drag.x;
      const dy = pointer.y - this.drag.y;
      this.drag.moved += Math.abs(dx) + Math.abs(dy);

      if (this.drag.moved > 4) {
        const cam = this.cameras.main;
        cam.panEffect.reset();
        cam.zoomEffect.reset();
        cam.scrollX -= dx / cam.zoom;
        cam.scrollY -= dy / cam.zoom;
      }
      this.drag.x = pointer.x;
      this.drag.y = pointer.y;
    });

    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      const wasClick = this.drag.moved < 5;
      this.drag.active = false;
      if (!wasClick) {
        this.suppressDeselect = false;
        return;
      }
      if (this.suppressDeselect) {
        this.suppressDeselect = false;
        return;
      }
      this.clearSelection();
      this.walkToPointer(pointer);
    });

    this.input.on(
      "wheel",
      (_pointer: Phaser.Input.Pointer, _objects: unknown[], _dx: number, dy: number) => {
        const cam = this.cameras.main;
        cam.panEffect.reset();
        cam.setZoom(
          Phaser.Math.Clamp(cam.zoom - dy * 0.0012, CAMERA.minZoom, CAMERA.maxZoom),
        );
      },
    );

    const keyboard = this.input.keyboard;
    if (keyboard) {
      keyboard.on("keydown-ESC", () => this.clearSelection());
      keyboard.on("keydown-PLUS", () => this.zoomBy(0.15));
      keyboard.on("keydown-MINUS", () => this.zoomBy(-0.15));
      keyboard.on("keydown-EQUALS", () => this.zoomBy(0.15));
    }
  }

  private wireBuilding(handles: BuildingHandles) {
    const { landmark, hit } = handles;

    hit.on("pointerover", () => {
      if (this.lastHover === landmark.id) return;
      this.lastHover = landmark.id;
      for (const other of this.buildings.values()) {
        other.setHighlight(other.landmark.id === landmark.id);
      }
      mapBridge.emit("hover", { landmarkId: landmark.id });
    });

    hit.on("pointerout", () => {
      if (this.lastHover !== landmark.id) return;
      this.lastHover = null;
      handles.setHighlight(false);
      mapBridge.emit("hover", { landmarkId: null });
    });

    hit.on(
      "pointerdown",
      (
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        event.stopPropagation();
        this.suppressDeselect = true;
        this.enterLandmark(landmark.id, true);
      },
    );
  }

  // ── Secret treasures ────────────────────────────────────────
  /**
   * Secret nodes come from `config/quests.json` but are anchored to real
   * landmarks (Strachey, Sheru Tea Stall, the Library, Shamshad Market, Duck
   * Point) so their map positions follow the approved geography, not the
   * schematic JSON x/y.
   */
  private createSecretMarkers() {
    for (const node of SECRET_NODES) {
      const p = isoToScreen(node.position.x, node.position.y);
      const container = this.add.container(p.x, p.y);
      const halo = this.add.circle(0, 0, 18, 0xffd98a, 0.16);
      const ring = this.add.circle(0, 0, 11).setStrokeStyle(2, 0xffd98a, 0.9);
      const glyph = this.add
        .text(0, 0, node.active ? "✦" : "◇", {
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "17px",
          color: "#ffe9b8",
          stroke: "#2c1f0d",
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      container.add([halo, ring, glyph]);
      container.setDepth(p.y + 6);
      container.setSize(36, 36);
      this.enableSecretHit(container);

      container.on(
        "pointerdown",
        (
          _pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          event.stopPropagation();
          this.suppressDeselect = true;
          this.walkTo(node.position);
          const cam = this.cameras.main;
          cam.panEffect.reset();
          cam.zoomEffect.reset();
          cam.pan(p.x - 40, p.y - 60, 600, "Sine.easeInOut");
          cam.zoomTo(
            Phaser.Math.Clamp(0.72, CAMERA.minZoom, CAMERA.maxZoom),
            600,
            "Sine.easeInOut",
          );
        },
      );

      this.tweens.add({
        targets: [halo, ring],
        scale: { from: 0.82, to: 1.3 },
        alpha: { from: 0.9, to: 0.2 },
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      this.secretMarkers.set(node.id, { container, glyph });
    }
  }

  private enableSecretHit(container: Phaser.GameObjects.Container) {
    container.setInteractive(
      new Phaser.Geom.Circle(0, 0, 18),
      Phaser.Geom.Circle.Contains,
    );
  }

  /** Dim and tick off markers whose treasure the player has already reported. */
  private applyTreasureState() {
    for (const [id, marker] of this.secretMarkers) {
      const node = SECRET_NODES.find((entry) => entry.id === id);
      const found = this.foundTreasures.has(id);
      marker.container.setAlpha(found ? 0.2 : node?.active === false ? 0.55 : 0.95);
      marker.glyph.setText(found ? "✓" : node?.active === false ? "◇" : "✦");
      if (found) {
        marker.container.disableInteractive();
      } else if (!marker.container.input) {
        this.enableSecretHit(marker.container);
      }
    }
    if (this.nearTreasureId && this.foundTreasures.has(this.nearTreasureId)) {
      this.nearTreasureId = null;
      mapBridge.emit("nearTreasure", { nodeId: null });
    }
  }

  private updateTreasureProximity() {
    let nearest: string | null = null;
    let best = Infinity;
    for (const node of SECRET_NODES) {
      if (this.foundTreasures.has(node.id)) continue;
      const distance = Math.hypot(
        this.walkPoint.gx - node.position.x,
        this.walkPoint.gy - node.position.y,
      );
      if (distance <= node.radiusUnits && distance < best) {
        best = distance;
        nearest = node.id;
      }
    }
    if (nearest === this.nearTreasureId) return;
    this.nearTreasureId = nearest;
    mapBridge.emit("nearTreasure", { nodeId: nearest });
  }

  // ── Selection & movement ────────────────────────────────────
  private clearSelection() {
    for (const building of this.buildings.values()) building.setHighlight(false);
    this.lastHover = null;
    mapBridge.emit("hover", { landmarkId: null });
    mapBridge.emit("deselect", { reason: "empty-click" });
  }

  enterLandmark(landmarkId: string, walk: boolean) {
    const landmark = getLandmark(landmarkId);
    if (!landmark) return;

    // A deliberate selection or deep link outranks the opening camera sweep.
    this.introPlayed = true;

    for (const building of this.buildings.values()) {
      building.setHighlight(building.landmark.id === landmarkId);
    }
    this.lastHover = landmarkId;
    mapBridge.emit("select", { landmarkId });
    mapBridge.emit("hover", { landmarkId });

    if (walk) this.walkTo(doorPoint(landmark));

    const cam = this.cameras.main;
    const handles = this.buildings.get(landmarkId);
    if (handles) {
      cam.panEffect.reset();
      cam.zoomEffect.reset();
      cam.pan(handles.screen.x - 60, handles.screen.y - 80, 650, "Sine.easeInOut");
      cam.zoomTo(Phaser.Math.Clamp(0.7, CAMERA.minZoom, CAMERA.maxZoom), 650, "Sine.easeInOut");
    }
  }

  private walkTo(target: { x: number; y: number }) {
    const distance = Math.hypot(
      target.x - this.walkPoint.gx,
      target.y - this.walkPoint.gy,
    );
    const duration = Phaser.Math.Clamp(distance * 190, 500, 4200);

    this.tweens.killTweensOf(this.walkPoint);
    this.tweens.add({
      targets: this.walkPoint,
      gx: target.x,
      gy: target.y,
      duration,
      ease: "Sine.easeInOut",
      onStart: () => {
        this.dismissWalkHint();
        this.avatar.nameplate.setAlpha(0.65);
      },
      onUpdate: () => {
        const screen = isoToScreen(this.walkPoint.gx, this.walkPoint.gy);
        this.avatar.root.setPosition(screen.x, screen.y).setDepth(screen.y + 2);
        this.bobPhase += 0.32;
        this.avatar.sprite.setY(Math.sin(this.bobPhase) * 1.7);
        mapBridge.emit("moved", { x: this.walkPoint.gx, y: this.walkPoint.gy });
        this.updateZone();
      },
      onComplete: () => {
        this.avatar.sprite.setY(0);
        this.avatar.nameplate.setAlpha(1);
        this.updateZone(true);
      },
    });
  }

  private updateZone(force = false) {
    const zone = zoneAt({ x: this.walkPoint.gx, y: this.walkPoint.gy }, 1.7);
    const id = zone?.id ?? null;
    if (!force && id === this.currentZone) return;
    this.currentZone = id;
    mapBridge.emit("zone", { landmarkId: id });
  }

  // ── React → Phaser commands ─────────────────────────────────
  private registerCommands() {
    mapBridge.registerCommand("focus", ({ landmarkId }) => {
      this.enterLandmark(landmarkId, false);
    });

    mapBridge.registerCommand("travel", ({ landmarkId }) => {
      this.enterLandmark(landmarkId, true);
    });

    mapBridge.registerCommand("reset", () => {
      this.clearSelection();
      const cam = this.cameras.main;
      const b = this.contentBounds();
      cam.pan(b.cx, b.cy + 40, 550, "Sine.easeInOut");
      cam.zoomTo(this.overviewZoom(), 550, "Sine.easeInOut");
    });

    mapBridge.registerCommand("zoom-in", () => this.zoomBy(0.15));
    mapBridge.registerCommand("zoom-out", () => this.zoomBy(-0.15));

    mapBridge.registerCommand("avatar", (avatar: AvatarConfig) => {
      const position = this.avatar.root;
      const x = position.x;
      const y = position.y;
      const depth = position.depth;
      this.avatar.root.destroy(true);
      this.avatar = createAvatar(this, avatar, this.options.displayName || "Alig");
      this.avatar.root.setPosition(x, y).setDepth(depth);
      if (this.hintDismissed) this.avatar.dismissHint(true);
    });

    mapBridge.registerCommand("treasures", ({ found }) => {
      this.foundTreasures = new Set(found);
      this.applyTreasureState();
    });
  }
}

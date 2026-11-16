#!/usr/bin/env node
/**
 * Capture the landing-page hero from the real campus scene.
 *
 *   pnpm --filter @amu/web dev            # dev server on :3001 (needs __amuGame)
 *   chrome --headless --remote-debugging-port=9222 …
 *   node scripts/capture-hero.mjs http://127.0.0.1:3001/campus \
 *     apps/web/public/hero/campus-hero.webp
 *
 * The hero on `/` is a still of the exact scene `/campus` renders, so the
 * landing page can never drift into a different art style. Re-run this after
 * any change to `map-engine/render` — the camera framing, the four featured
 * labels and the hidden HUD chrome all live here, not in the page.
 *
 * Env knobs: VW/VH (CSS viewport), DSF (device scale factor), WIDTH/QUALITY
 * (output webp), ASPECT, LABEL_MAX, MAX_ZOOM, FEATURED (comma-separated ids),
 * OUT_PNG (also keep the raw screenshot), CDP_PORT.
 *
 * Dev-only: the page exposes `window.__amuGame` only in development builds.
 */
import fs from "node:fs";

const port = process.env.CDP_PORT || "9222";
const url = process.argv[2];
const out = process.argv[3];
if (!url || !out) {
  console.error("usage: capture-hero.mjs <campus-url> <output.webp>");
  process.exit(1);
}

const VW = Number(process.env.VW || 900);
const VH = Number(process.env.VH || 760);
const DSF = Number(process.env.DSF || 2);
const WAIT_MS = Number(process.env.WAIT_MS || 12000);
const ASPECT = Number(process.env.ASPECT || 4 / 3);
const MAX_ZOOM = Number(process.env.MAX_ZOOM || 1.05);
const LABEL_MAX = Number(process.env.LABEL_MAX || 1.62);
const WIDTH = Number(process.env.WIDTH || 1400);
const QUALITY = Number(process.env.QUALITY || 0.86);
const FEATURED = (
  process.env.FEATURED || "zhcet,strachey-hall,maulana-azad-library,bab-e-syed"
).split(",");

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
if (!page) {
  console.error(`no Chrome page on :${port}`);
  process.exit(1);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);

let id = 0;
const pending = new Map();
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const msgId = ++id;
    pending.set(msgId, resolve);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
const evaluate = async (expression) => {
  const res = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (res.result?.exceptionDetails) {
    throw new Error(res.result.exceptionDetails.exception?.description ?? "eval failed");
  }
  return res.result?.result?.value;
};

await new Promise((resolve) => ws.addEventListener("open", resolve));
await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: VW,
  height: VH,
  deviceScaleFactor: DSF,
  mobile: false,
});
await send("Page.navigate", { url });
await new Promise((r) => setTimeout(r, WAIT_MS));

// Pass 1 — where are the featured landmarks, and how big is the canvas?
const info = await evaluate(`(() => {
  const game = window.__amuGame;
  if (!game) return { error: "no __amuGame — run a development build" };
  const scene = game.scene.getScene("CampusScene");
  if (!scene || !scene.buildings) return { error: "scene not ready" };
  const rect = document.querySelector(".campus-map")?.getBoundingClientRect();
  const items = {};
  for (const [key, handles] of scene.buildings.entries()) {
    items[key] = {
      x: handles.screen.x,
      y: handles.screen.y,
      h: handles.landmark.style.height,
    };
  }
  return {
    rect: rect && { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    items,
  };
})()`);

if (info.error) {
  console.error(info.error);
  process.exit(1);
}

const featured = FEATURED.map((key) => info.items[key]).filter(Boolean);
if (featured.length === 0) {
  console.error("none of the featured landmarks exist");
  process.exit(1);
}

// Crop inside the canvas at the hero frame's aspect ratio.
const rect = info.rect;
let cropW = rect.width;
let cropH = cropW / ASPECT;
if (cropH > rect.height) {
  cropH = rect.height;
  cropW = cropH * ASPECT;
}
const cropX = rect.x + (rect.width - cropW) / 2;
const cropY = rect.y + (rect.height - cropH) / 2;

// Frame the four landmarks with room for the hero cards that sit on top.
const padX = 210;
const padTop = 260;
const padBottom = 190;
const minX = Math.min(...featured.map((f) => f.x)) - padX;
const maxX = Math.max(...featured.map((f) => f.x)) + padX;
const minY = Math.min(...featured.map((f) => f.y - f.h)) - padTop;
const maxY = Math.max(...featured.map((f) => f.y)) + padBottom;

const zoom = Math.min(cropW / (maxX - minX), cropH / (maxY - minY), MAX_ZOOM);
const centerX = (minX + maxX) / 2;
const centerY = (minY + maxY) / 2;

// Pass 2 — frame the camera, keep only the four hero names, drop the HUD,
// then pause the scene so nothing drifts before the screenshot.
await evaluate(`(() => {
  const scene = window.__amuGame.scene.getScene("CampusScene");
  const cam = scene.cameras.main;
  cam.stopFollow();
  cam.zoomTo(${zoom}, 0);
  cam.setZoom(${zoom});
  cam.centerOn(${centerX}, ${centerY});

  const featured = new Set(${JSON.stringify(FEATURED)});
  for (const [id, handles] of scene.buildings.entries()) {
    handles.label.setVisible(featured.has(id));
    if (featured.has(id)) {
      handles.label.setScale(Math.min(${LABEL_MAX}, Math.max(1, 0.78 / ${zoom})));
    }
  }
  scene.avatar?.nameplate.setVisible(false);
  for (const selector of [".hud-layer", ".quick-jump", ".companion-bar", ".chat-dock"]) {
    for (const el of document.querySelectorAll(selector)) el.style.display = "none";
  }
  scene.scene.pause();
  return true;
})()`);

await new Promise((r) => setTimeout(r, 500));

const shot = await send("Page.captureScreenshot", {
  format: "png",
  clip: { x: cropX, y: cropY, width: cropW, height: cropH, scale: 1 },
});
const png = Buffer.from(shot.result.data, "base64");
if (process.env.OUT_PNG) fs.writeFileSync(process.env.OUT_PNG, png);

// Downscale and encode with the same browser — no native image tooling needed.
const encoded = await evaluate(`(async () => {
  const img = new Image();
  img.src = "data:image/png;base64,${png.toString("base64")}";
  await img.decode();
  const scale = ${WIDTH} / img.naturalWidth;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { data: canvas.toDataURL("image/webp", ${QUALITY}), w: canvas.width, h: canvas.height };
})()`);

fs.writeFileSync(out, Buffer.from(encoded.data.split(",")[1], "base64"));
console.log(`wrote ${out} ${encoded.w}x${encoded.h} (zoom ${zoom.toFixed(3)})`);
ws.close();

import { avatarSvgMarkup } from "./lib/avatar-art";
import { AVATAR_PRESETS, CAP_OPTIONS } from "@amu/config";
import { writeFileSync } from "node:fs";
const base = AVATAR_PRESETS[0];
const caps = CAP_OPTIONS.filter((c) => ["amu-cap","amusu","amu-baseball"].includes(c.id));
const cards = caps.map((cap) => `<figure><div class="art">${avatarSvgMarkup({ ...base, cap: cap.id })}</div><figcaption>${cap.label}</figcaption></figure>`).join("");
writeFileSync("apps/web/.tmp-full.html", `<!doctype html><meta charset="utf-8"><style>
body{background:#f2ede3;font-family:system-ui;margin:0;padding:16px;color:#2a1d12}
.grid{display:flex;gap:14px}
figure{margin:0;text-align:center;width:260px}
.art{background:#e7ddcb;border-radius:14px;padding:10px}
svg{width:240px;height:auto;display:block;margin:0 auto}
figcaption{font-size:14px;margin-top:6px}
</style><div class="grid">${cards}</div>`);

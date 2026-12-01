import { avatarSvgMarkup } from "./lib/avatar-art";
import { AVATAR_PRESETS, CAP_OPTIONS } from "@amu/config";
import { writeFileSync } from "node:fs";
const base = AVATAR_PRESETS[0];
const cards = CAP_OPTIONS.map((cap) => `<figure><div class="art">${avatarSvgMarkup({ ...base, cap: cap.id }, { headOnly: true })}</div><figcaption>${cap.label}</figcaption></figure>`).join("");
writeFileSync("apps/web/.tmp-caps.html", `<!doctype html><meta charset="utf-8"><style>
body{background:#f2ede3;font-family:system-ui;margin:0;padding:16px;color:#2a1d12}
.grid{display:flex;gap:12px}
figure{margin:0;text-align:center;width:240px}
.art{background:#e7ddcb;border-radius:14px;padding:10px}
svg{width:220px;height:auto;display:block;margin:0 auto}
figcaption{font-size:14px;margin-top:6px}
</style><div class="grid">${cards}</div>`);

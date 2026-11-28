"use client";

import { AVATAR_PRESETS, CAP_OPTIONS, type CapStyle } from "@amu/config";
import { AvatarSprite } from "@/components/onboarding/AvatarSprite";

const BASE = AVATAR_PRESETS[0];

export default function AvatarLabPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Headwear lab</h1>
      {(["swept", "long"] as const).map((face) => (
        <section key={face} className="mb-10">
          <h2 className="mb-3 text-sm uppercase tracking-widest">{face}</h2>
          <div className="flex flex-wrap gap-6">
            {CAP_OPTIONS.map((option) => {
              const config = { ...BASE, face, cap: option.id as CapStyle };
              return (
                <figure key={option.id} className="w-[200px]">
                  <div className="rounded-2xl bg-sand-100 p-2">
                    <AvatarSprite config={config} className="h-[240px] w-full" />
                  </div>
                  <figcaption className="mt-2 text-sm font-medium">{option.label}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}

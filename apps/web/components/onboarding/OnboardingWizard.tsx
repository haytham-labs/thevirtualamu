"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ACCENT_COLOURS,
  AVATAR_PRESETS,
  CAP_OPTIONS,
  DEFAULT_AVATAR,
  DEPARTMENTS,
  FACULTY_LABEL,
  HALL_GROUPS,
  HALLS_BY_ID,
  HAIR_TONES,
  PAJAMA_COLOURS,
  PIN_OPTIONS,
  ROLES,
  SHERWANI_COLOURS,
  SKIN_TONES,
  getDepartment,
} from "@amu/config";
import type { AvatarConfig } from "@amu/config";
import type { Role } from "@amu/shared";
import { Badge } from "@amu/ui";
import { AvatarSprite } from "@/components/onboarding/AvatarSprite";
import { usePlayer } from "@/game-mechanics/usePlayer";

const STEPS = ["Your role", "Your AMU story", "Your avatar"] as const;

export function OnboardingWizard() {
  const router = useRouter();
  const { profile, avatar: savedAvatar, hydrated, actions } = usePlayer();

  const [step, setStep] = useState(0);
  const [role, setRole] = useState<Role>("alumni");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [hallId, setHallId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [batchYear, setBatchYear] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("India");
  const [identifier, setIdentifier] = useState("");
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const prefilled = useRef(false);
  useEffect(() => {
    if (!hydrated || prefilled.current) return;
    prefilled.current = true;
    if (profile) {
      setRole(profile.role);
      setName(profile.name);
      setEmail(profile.email ?? "");
      setHallId(profile.hallId ?? "");
      setDepartmentId(profile.departmentId ?? "");
      setBatchYear(profile.batchYear ? String(profile.batchYear) : "");
      setCity(profile.city ?? "");
      setCountry(profile.country ?? "India");
    }
    setAvatar(savedAvatar);
  }, [hydrated, profile, savedAvatar]);

  const hall = hallId ? HALLS_BY_ID[hallId] : undefined;
  const department = getDepartment(departmentId);
  const isEditing = Boolean(profile);

  const departmentsByFaculty = useMemo(() => {
    const groups = new Map<string, typeof DEPARTMENTS>();
    for (const item of DEPARTMENTS) {
      const list = groups.get(item.facultyKind) ?? [];
      list.push(item);
      groups.set(item.facultyKind, list);
    }
    return [...groups.entries()];
  }, []);

  const identityLabel =
    role === "student"
      ? "Enrollment number"
      : role === "faculty"
        ? "Faculty ID"
        : role === "staff"
          ? "Staff ID"
          : "AMU reference (optional)";

  const identityHint =
    role === "student"
      ? "Your AMU enrollment number (e.g. GH1234). Queued for review — never shown publicly."
      : role === "faculty" || role === "staff"
        ? "Your university ID. Reviewed by the alumni office before the verified badge appears."
        : "Hall, batch or department details help us verify you faster.";

  function next() {
    setError(null);
    if (step === 1) {
      if (name.trim().length < 2) {
        setError("Please tell us your name so Aligs can find you.");
        return;
      }
      if (role === "student" && identifier.trim().length === 0) {
        setError("Add your enrollment number to queue the student badge. You can still browse without it.");
      }
    }
    setStep((current) => Math.min(2, current + 1));
  }

  async function finish() {
    if (name.trim().length < 2) {
      setStep(1);
      setError("Please tell us your name.");
      return;
    }
    setSubmitting(true);
    setError(null);

    const profileId = profile?.id ?? `alig-${Date.now().toString(36)}`;

    actions.completeOnboarding(
      {
        id: profileId,
        name: name.trim(),
        email: email.trim() || undefined,
        role,
        hallId: hallId || undefined,
        departmentId: departmentId || undefined,
        batchYear: batchYear ? Number(batchYear) : undefined,
        city: city.trim() || undefined,
        country: country.trim() || undefined,
        headline:
          role === "student"
            ? "Student at AMU"
            : role === "faculty"
              ? "Faculty at AMU"
              : role === "staff"
                ? "Staff at AMU"
                : role === "affiliate"
                  ? "Friend of AMU"
                  : "Alig, always",
        verified: false,
      },
      avatar,
    );

    try {
      await fetch("/api/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          role,
          identifier: identifier.trim() || undefined,
          hallId: hallId || undefined,
          departmentId: departmentId || undefined,
          batchYear: batchYear ? Number(batchYear) : undefined,
        }),
      });
    } catch {
      // Verification is best-effort in the demo; the local profile still works.
    }

    router.push("/campus");
  }

  function randomiseAvatar() {
    const preset = AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)];
    setAvatar({
      ...preset,
      presetId: "custom",
      sherwani: SHERWANI_COLOURS[Math.floor(Math.random() * SHERWANI_COLOURS.length)].hex,
      skin: SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)],
      accent: ACCENT_COLOURS[Math.floor(Math.random() * ACCENT_COLOURS.length)].hex,
    });
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Onboarding · under 60 seconds</p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl">
            {isEditing ? "Update your Alig card" : "Take your place on campus"}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-ink-500">
            Pick a role, claim your hall and department, then design an avatar with a
            little AMU flair. Verification is optional and never blocks browsing.
          </p>
        </div>
        <Link href="/campus" className="btn btn-ghost btn-sm">
          Skip to the map
        </Link>
      </div>

      <div className="wizard-steps mb-5">
        {STEPS.map((label, index) => (
          <div
            key={label}
            className="wizard-step"
            data-active={index === step}
            data-done={index < step}
          >
            <span className="wizard-dot" aria-hidden>
              {index < step ? "✓" : index + 1}
            </span>
            {label}
            {index < STEPS.length - 1 ? <span className="text-sand-300">—</span> : null}
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="card flex flex-col gap-5">
          {step === 0 ? (
            <>
              <div>
                <h2 className="font-display text-xl">How are you part of AMU?</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Your role sets your badge, your permissions and how Aligs find you.
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {ROLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className="rounded-2xl border p-3 text-left transition"
                    style={{
                      borderColor: role === item.id ? "#6f3329" : "rgba(111,51,41,0.15)",
                      background: role === item.id ? "#fff" : "rgba(255,255,255,0.55)",
                      boxShadow:
                        role === item.id ? "0 0 0 2px rgba(195,155,69,0.3)" : "none",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <Badge tone={item.tone}>{item.label}</Badge>
                      <span className="font-display text-lg text-sand-300" aria-hidden>
                        {item.glyph}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-ink-500">{item.blurb}</p>
                    <p className="mt-2 text-[11px] font-medium text-sand-700">
                      {item.can[0]} · {item.can[1]}
                    </p>
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div>
                <h2 className="font-display text-xl">Your AMU story</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Only your name and role are public. Contact details stay private.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="field sm:col-span-1">
                  <span className="field-label">Full name *</span>
                  <input
                    className="input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ayesha Siddiqui"
                    autoComplete="name"
                    required
                  />
                </label>
                <label className="field">
                  <span className="field-label">Email (private)</span>
                  <input
                    className="input"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </label>

                <label className="field">
                  <span className="field-label">Hall / community</span>
                  <select
                    className="select"
                    value={hallId}
                    onChange={(event) => setHallId(event.target.value)}
                  >
                    <option value="">Not a hall resident / prefer not to say</option>
                    {HALL_GROUPS.map((group) => (
                      <optgroup key={group.kind} label={group.label}>
                        {group.halls.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">Department / faculty</span>
                  <select
                    className="select"
                    value={departmentId}
                    onChange={(event) => setDepartmentId(event.target.value)}
                  >
                    <option value="">Choose a department</option>
                    {departmentsByFaculty.map(([faculty, list]) => (
                      <optgroup key={faculty} label={FACULTY_LABEL[faculty as keyof typeof FACULTY_LABEL]}>
                        {list.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">Batch year</span>
                  <input
                    className="input"
                    inputMode="numeric"
                    value={batchYear}
                    onChange={(event) => setBatchYear(event.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="2019"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="field">
                    <span className="field-label">City</span>
                    <input
                      className="input"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      placeholder="Bengaluru"
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Country</span>
                    <input
                      className="input"
                      value={country}
                      onChange={(event) => setCountry(event.target.value)}
                      placeholder="India"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-sand-700/15 bg-sand-100/60 p-3">
                <label className="field">
                  <span className="field-label">{identityLabel}</span>
                  <input
                    className="input"
                    value={identifier}
                    onChange={(event) => setIdentifier(event.target.value)}
                    placeholder={role === "student" ? "GH1234" : "Optional"}
                  />
                  <span className="field-hint">{identityHint}</span>
                </label>
                <p className="mt-2 text-[11px] text-ink-500">
                  We never ask for your AMU password. IDs are stored as a queued
                  verification request and reviewed by the alumni office.
                </p>
              </div>

              {process.env.NEXT_PUBLIC_AUTH_ENABLED === "true" ? (
                <div className="flex flex-wrap gap-2">
                  <a href="/api/auth/signin/linkedin?callbackUrl=/onboarding" className="btn btn-ghost btn-sm">
                    Continue with LinkedIn
                  </a>
                  <a href="/api/auth/signin/google?callbackUrl=/onboarding" className="btn btn-ghost btn-sm">
                    Continue with Google
                  </a>
                </div>
              ) : (
                <p className="text-[11px] text-ink-400">
                  OAuth (LinkedIn / Google) activates when provider keys are configured.
                  The demo uses a local profile.
                </p>
              )}
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl">Design your Alig</h2>
                  <p className="mt-1 text-sm text-ink-500">
                    Sherwani, Aligarh pajama, caps, department pins and the graduation
                    stole. This sprite is what walks the campus map.
                  </p>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={randomiseAvatar}>
                  Surprise me
                </button>
              </div>

              <div className="preset-row" role="listbox" aria-label="Avatar presets">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.presetId}
                    type="button"
                    role="option"
                    aria-selected={avatar.presetId === preset.presetId}
                    className="preset-card"
                    data-selected={avatar.presetId === preset.presetId}
                    onClick={() => setAvatar(preset)}
                  >
                    <AvatarSprite config={preset} />
                    <span className="preset-name">
                      {preset.presetId.replaceAll("-", " ")}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="field-label mb-1.5">Sherwani</p>
                  <div className="flex flex-wrap gap-2">
                    {SHERWANI_COLOURS.map((colour) => (
                      <button
                        key={colour.id}
                        type="button"
                        className="swatch"
                        style={{ background: colour.hex }}
                        data-selected={avatar.sherwani === colour.hex}
                        aria-label={colour.label}
                        title={colour.label}
                        onClick={() => setAvatar((current) => ({ ...current, sherwani: colour.hex, presetId: "custom" }))}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="field-label mb-1.5">Stole / accent</p>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_COLOURS.map((colour) => (
                      <button
                        key={colour.id}
                        type="button"
                        className="swatch"
                        style={{ background: colour.hex }}
                        data-selected={avatar.accent === colour.hex}
                        aria-label={colour.label}
                        title={colour.label}
                        onClick={() => setAvatar((current) => ({ ...current, accent: colour.hex, presetId: "custom" }))}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="field-label mb-1.5">Skin tone</p>
                  <div className="flex flex-wrap gap-2">
                    {SKIN_TONES.map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        className="swatch"
                        style={{ background: tone }}
                        data-selected={avatar.skin === tone}
                        aria-label="Skin tone"
                        onClick={() => setAvatar((current) => ({ ...current, skin: tone, presetId: "custom" }))}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="field-label mb-1.5">Hair</p>
                  <div className="flex flex-wrap gap-2">
                    {HAIR_TONES.map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        className="swatch"
                        style={{ background: tone }}
                        data-selected={avatar.hair === tone}
                        aria-label="Hair colour"
                        onClick={() => setAvatar((current) => ({ ...current, hair: tone, presetId: "custom" }))}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="field-label mb-1.5">Pajama</p>
                  <div className="flex flex-wrap gap-2">
                    {PAJAMA_COLOURS.map((colour) => (
                      <button
                        key={colour.id}
                        type="button"
                        className="swatch"
                        style={{ background: colour.hex }}
                        data-selected={avatar.pajama === colour.hex}
                        aria-label={colour.label}
                        title={colour.label}
                        onClick={() => setAvatar((current) => ({ ...current, pajama: colour.hex, presetId: "custom" }))}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="field-label mb-1.5">Headwear</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CAP_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className="chip"
                        data-active={avatar.cap === option.id}
                        onClick={() => setAvatar((current) => ({ ...current, cap: option.id, presetId: "custom" }))}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <p className="field-label mb-1.5">Department pin</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PIN_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className="chip"
                        data-active={avatar.pin === option.id}
                        onClick={() => setAvatar((current) => ({ ...current, pin: option.id, presetId: "custom" }))}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 sm:col-span-2">
                  <label className="flex items-center gap-2 text-sm text-ink-700">
                    <input
                      type="checkbox"
                      checked={avatar.stole}
                      onChange={(event) =>
                        setAvatar((current) => ({ ...current, stole: event.target.checked }))
                      }
                    />
                    Graduation stole
                  </label>
                  <label className="flex items-center gap-2 text-sm text-ink-700">
                    <input
                      type="checkbox"
                      checked={avatar.spectacles}
                      onChange={(event) =>
                        setAvatar((current) => ({ ...current, spectacles: event.target.checked }))
                      }
                    />
                    Spectacles
                  </label>
                </div>
              </div>
            </>
          ) : null}

          {error ? (
            <p role="alert" className="rounded-xl border border-sand-600/30 bg-sand-100 px-3 py-2 text-sm text-sand-800">
              {error}
            </p>
          ) : null}

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-sand-700/12 pt-4">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              disabled={step === 0}
            >
              Back
            </button>
            {step < 2 ? (
              <button type="button" className="btn btn-primary" onClick={next}>
                Continue
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={finish} disabled={submitting}>
                {submitting ? "Saving…" : isEditing ? "Save changes" : "Enter the campus"}
              </button>
            )}
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <div className="card">
            <p className="eyebrow mb-3">Your Alig card</p>
            <div className="avatar-stage">
              <AvatarSprite config={avatar} title={`${name || "Your"} avatar`} />
            </div>
            <div className="mt-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg">{name || "Your name"}</h3>
                <Badge tone={ROLES.find((item) => item.id === role)?.tone ?? "neutral"}>
                  {ROLES.find((item) => item.id === role)?.label ?? role}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-ink-500">
                {department?.name ?? hall?.name ?? "AMU community"}
              </p>
              <p className="mt-1 text-xs text-ink-400">
                {[hall?.shortName, department?.shortName, batchYear ? `Batch ${batchYear}` : null, city]
                  .filter(Boolean)
                  .join(" · ") || "Hall, department and city will appear here"}
              </p>
              {hall ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-sand-700">
                  <span className="h-2 w-2 rounded-full" style={{ background: hall.color }} aria-hidden />
                  {hall.vibe}
                </p>
              ) : null}
            </div>
          </div>

          <div className="card card-tight bg-sand-100/70">
            <p className="text-xs font-semibold text-ink-700">What happens next</p>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-ink-500">
              <li>· Your profile is saved locally so you can walk the map immediately.</li>
              <li>· Verification IDs sit in a reviewed queue — no automatic access is granted.</li>
              <li>· You start at Bab-e-Syed with 40 XP for joining and designing an avatar.</li>
              <li>· Hall XP counts toward the inter-hall leaderboard from your first quest.</li>
            </ul>
          </div>

          {isEditing ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                actions.reset();
                setStep(0);
                setName("");
                setAvatar(DEFAULT_AVATAR);
              }}
            >
              Reset this device profile
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

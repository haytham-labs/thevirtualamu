"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ACCENT_COLOURS,
  AVATAR_FACES,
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
  getFace,
  withFace,
} from "@amu/config";
import type { AvatarConfig } from "@amu/config";
import type { Role } from "@amu/shared";
import { Badge } from "@amu/ui";
import { AvatarSprite } from "@/components/onboarding/AvatarSprite";
import { usePlayer } from "@/game-mechanics/usePlayer";

const STEPS = ["Your role", "Your AMU story", "Your avatar"] as const;

interface ColourOption {
  id: string;
  label: string;
  hex: string;
}

/** "sherwani-classic" → "Sherwani classic". */
function presetLabel(id: string): string {
  const words = id.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function ColourField({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: ColourOption[];
  value: string;
  onPick: (hex: string) => void;
}) {
  const selected = options.find((option) => option.hex === value);
  return (
    <div className="colour-field">
      <div className="colour-field-head">
        <span className="field-label">{label}</span>
        <span className="colour-value">{selected?.label ?? "Custom"}</span>
      </div>
      <div className="swatch-row" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="swatch"
            style={{ background: option.hex }}
            data-selected={value === option.hex}
            aria-label={option.label}
            aria-pressed={value === option.hex}
            title={option.label}
            onClick={() => onPick(option.hex)}
          />
        ))}
      </div>
    </div>
  );
}

function ToneField({
  label,
  tones,
  value,
  onPick,
}: {
  label: string;
  tones: string[];
  value: string;
  onPick: (hex: string) => void;
}) {
  return (
    <div className="colour-field">
      <div className="colour-field-head">
        <span className="field-label">{label}</span>
      </div>
      <div className="swatch-row" role="group" aria-label={label}>
        {tones.map((tone, index) => (
          <button
            key={tone}
            type="button"
            className="swatch"
            style={{ background: tone }}
            data-selected={value === tone}
            aria-label={`${label} ${index + 1}`}
            aria-pressed={value === tone}
            onClick={() => onPick(tone)}
          />
        ))}
      </div>
    </div>
  );
}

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
  const activeRole = ROLES.find((item) => item.id === role);
  const activePreset = avatar.presetId;
  const activeFace = getFace(avatar.face);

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
    const face = AVATAR_FACES[Math.floor(Math.random() * AVATAR_FACES.length)];
    setAvatar({
      ...preset,
      presetId: "custom",
      face: face.id,
      skin: face.skin,
      sherwani: SHERWANI_COLOURS[Math.floor(Math.random() * SHERWANI_COLOURS.length)].hex,
      accent: ACCENT_COLOURS[Math.floor(Math.random() * ACCENT_COLOURS.length)].hex,
    });
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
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

      <ol className="wizard-steps mb-6" aria-label="Onboarding progress">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className="wizard-step"
            data-active={index === step}
            data-done={index < step}
            aria-current={index === step ? "step" : undefined}
          >
            <span className="wizard-bar" aria-hidden />
            <span className="wizard-row">
              <span className="wizard-dot" aria-hidden>
                {index < step ? "✓" : index + 1}
              </span>
              <span className="wizard-label">{label}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="two-col onboarding-grid" data-step={step}>
        <section className="card onboarding-card flex flex-col gap-6">
          {step === 0 ? (
            <>
              <div>
                <h2 className="font-display text-xl">How are you part of AMU?</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Your role sets your badge, your permissions and how Aligs find you.
                </p>
              </div>
              <div className="role-grid">
                {ROLES.map((item) => {
                  const selected = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className="role-card"
                      data-selected={selected}
                      aria-pressed={selected}
                    >
                      <span className="role-top">
                        <span className="role-glyph" aria-hidden>
                          {item.glyph}
                        </span>
                        <span className="role-label">{item.label}</span>
                        <span className="role-check" aria-hidden>
                          {selected ? "✓" : ""}
                        </span>
                      </span>
                      <span className="role-blurb">{item.blurb}</span>
                      <span className="role-can">
                        {item.can[0]}
                        {item.can[1] ? ` · ${item.can[1]}` : ""}
                      </span>
                    </button>
                  );
                })}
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

              <fieldset className="form-section">
                <legend>Who you are</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="field">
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
                </div>
              </fieldset>

              <fieldset className="form-section">
                <legend>Your AMU years</legend>
                <div className="grid gap-3 sm:grid-cols-2">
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
                        <optgroup
                          key={faculty}
                          label={FACULTY_LABEL[faculty as keyof typeof FACULTY_LABEL]}
                        >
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
                      onChange={(event) =>
                        setBatchYear(event.target.value.replace(/\D/g, "").slice(0, 4))
                      }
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
              </fieldset>

              <div className="verify-box">
                <div className="verify-head">
                  <span className="verify-icon" aria-hidden>
                    <svg viewBox="0 0 20 20" width="16" height="16" fill="none">
                      <path
                        d="M10 2.4 16 4.9v4.6c0 3.7-2.4 6.7-6 8.1-3.6-1.4-6-4.4-6-8.1V4.9L10 2.4Z"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m7.4 9.9 1.8 1.9 3.5-3.7"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div>
                    <p className="verify-title">Optional verification</p>
                    <p className="verify-copy">
                      We never ask for your AMU password. IDs go into a reviewed queue and
                      are never shown on your public profile.
                    </p>
                  </div>
                </div>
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
              </div>

              {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Link href="/sign-up" className="btn btn-primary btn-sm">
                    Create your account
                  </Link>
                  <Link href="/sign-in" className="btn btn-ghost btn-sm">
                    Already an Alig? Sign in
                  </Link>
                </div>
              ) : (
                <p className="text-[11px] text-ink-400">
                  Accounts open when Clerk keys are configured. The demo keeps your
                  profile in this browser only.
                </p>
              )}
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div>
                <h2 className="font-display text-xl">Design your Alig</h2>
                <p className="mt-1 text-sm text-ink-500">
                  Pick a face, then dress it in sherwani, Aligarh pyjama, a department
                  pin and the graduation stole. This sprite is what walks the campus map.
                </p>
              </div>

              <div className="preset-head">
                <span className="field-label">Start from a preset</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={randomiseAvatar}>
                  ✦ Surprise me
                </button>
              </div>

              <div className="preset-row" role="listbox" aria-label="Avatar presets">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.presetId}
                    type="button"
                    role="option"
                    aria-selected={activePreset === preset.presetId}
                    className="preset-card"
                    data-selected={activePreset === preset.presetId}
                    onClick={() => setAvatar(preset)}
                  >
                    <AvatarSprite config={preset} />
                    <span className="preset-name">{presetLabel(preset.presetId)}</span>
                  </button>
                ))}
              </div>

              <div className="customiser">
                <div className="customiser-group face-group">
                  <div className="customiser-field">
                    <div className="colour-field-head">
                      <span className="field-label">Face</span>
                      <span className="colour-value">
                        {activeFace ? activeFace.label : "Drawn illustration"}
                      </span>
                    </div>
                    <div className="face-row" role="group" aria-label="Avatar face">
                      <button
                        type="button"
                        className="face-chip"
                        data-active={!avatar.face}
                        aria-pressed={!avatar.face}
                        onClick={() =>
                          setAvatar((current) => ({
                            ...withFace(current, null),
                            presetId: "custom",
                          }))
                        }
                      >
                        <span className="face-chip-art" aria-hidden>
                          <AvatarSprite config={{ ...avatar, face: undefined }} />
                        </span>
                        <span className="face-chip-name">Drawn</span>
                      </button>
                      {AVATAR_FACES.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          className="face-chip"
                          data-active={avatar.face === option.id}
                          aria-pressed={avatar.face === option.id}
                          aria-label={option.label}
                          onClick={() =>
                            setAvatar((current) => ({
                              ...withFace(current, option.id),
                              presetId: "custom",
                            }))
                          }
                        >
                          <span className="face-chip-art">
                            <img
                              src={option.src}
                              alt=""
                              width={Math.round(38 * option.aspect)}
                              height={38}
                              loading="lazy"
                              decoding="async"
                            />
                          </span>
                          <span className="face-chip-name">{option.label.split(" ")[0]}</span>
                        </button>
                      ))}
                    </div>
                    <span className="field-hint">
                      {activeFace
                        ? "Neck and hands follow the portrait's tone. Sherwani, stole and pin stay yours."
                        : "The original hand-drawn Alig, with skin, hair and headwear controls."}
                    </span>
                  </div>
                </div>

                <div className="customiser-group">
                  <ColourField
                    label="Sherwani"
                    options={SHERWANI_COLOURS}
                    value={avatar.sherwani}
                    onPick={(hex) =>
                      setAvatar((current) => ({ ...current, sherwani: hex, presetId: "custom" }))
                    }
                  />
                  <ColourField
                    label="Stole / accent"
                    options={ACCENT_COLOURS}
                    value={avatar.accent}
                    onPick={(hex) =>
                      setAvatar((current) => ({ ...current, accent: hex, presetId: "custom" }))
                    }
                  />
                </div>

                <div className="customiser-group">
                  <ColourField
                    label="Pajama"
                    options={PAJAMA_COLOURS}
                    value={avatar.pajama}
                    onPick={(hex) =>
                      setAvatar((current) => ({ ...current, pajama: hex, presetId: "custom" }))
                    }
                  />
                  {!avatar.face ? (
                    <>
                      <ToneField
                        label="Skin tone"
                        tones={SKIN_TONES}
                        value={avatar.skin}
                        onPick={(hex) =>
                          setAvatar((current) => ({ ...current, skin: hex, presetId: "custom" }))
                        }
                      />
                      <ToneField
                        label="Hair"
                        tones={HAIR_TONES}
                        value={avatar.hair}
                        onPick={(hex) =>
                          setAvatar((current) => ({ ...current, hair: hex, presetId: "custom" }))
                        }
                      />
                    </>
                  ) : null}
                </div>

                <div className="customiser-group">
                  {!avatar.face ? (
                    <div className="customiser-field">
                      <span className="field-label">Headwear</span>
                      <div className="chip-row" role="group" aria-label="Headwear">
                        {CAP_OPTIONS.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            className="chip"
                            data-active={avatar.cap === option.id}
                            aria-pressed={avatar.cap === option.id}
                            onClick={() =>
                              setAvatar((current) => ({
                                ...current,
                                cap: option.id,
                                presetId: "custom",
                              }))
                            }
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="customiser-field">
                    <span className="field-label">Department pin</span>
                    <div className="chip-row" role="group" aria-label="Department pin">
                      {PIN_OPTIONS.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          className="chip"
                          data-active={avatar.pin === option.id}
                          aria-pressed={avatar.pin === option.id}
                          onClick={() =>
                            setAvatar((current) => ({
                              ...current,
                              pin: option.id,
                              presetId: "custom",
                            }))
                          }
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="customiser-group toggle-group">
                  <label className="toggle-row">
                    <span>
                      <span className="toggle-title">Graduation stole</span>
                      <span className="toggle-hint">Draped over the sherwani</span>
                    </span>
                    <input
                      type="checkbox"
                      className="toggle-input"
                      checked={avatar.stole}
                      onChange={(event) =>
                        setAvatar((current) => ({ ...current, stole: event.target.checked }))
                      }
                    />
                    <span className="toggle-track" aria-hidden>
                      <span className="toggle-thumb" />
                    </span>
                  </label>
                  {!avatar.face ? (
                    <label className="toggle-row">
                      <span>
                        <span className="toggle-title">Spectacles</span>
                        <span className="toggle-hint">Fine frames, no glare</span>
                      </span>
                      <input
                        type="checkbox"
                        className="toggle-input"
                        checked={avatar.spectacles}
                        onChange={(event) =>
                          setAvatar((current) => ({ ...current, spectacles: event.target.checked }))
                        }
                      />
                      <span className="toggle-track" aria-hidden>
                        <span className="toggle-thumb" />
                      </span>
                    </label>
                  ) : null}
                </div>
              </div>
            </>
          ) : null}

          {error ? (
            <p role="alert" className="form-error">
              <span aria-hidden>!</span>
              {error}
            </p>
          ) : null}

          <div className="wizard-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setStep((current) => Math.max(0, current - 1))}
              disabled={step === 0}
            >
              Back
            </button>
            <span className="wizard-actions-note">
              {step === 0
                ? "Step 1 of 3"
                : step === 1
                  ? "Step 2 of 3 · nothing is public yet"
                  : "Step 3 of 3 · your sprite is ready"}
            </span>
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

        <aside className="onboarding-aside">
          <div className="card pass-card">
            <div className="pass-head">
              <p className="eyebrow">Your Alig card</p>
              <span className="pass-live">
                <span className="live-dot" aria-hidden /> Live preview
              </span>
            </div>

            <div className="avatar-stage">
              <span className="avatar-halo" aria-hidden />
              <AvatarSprite config={avatar} title={`${name || "Your"} avatar`} />
              <span className="avatar-caption">On campus · Bab-e-Syed</span>
            </div>

            <div className="pass-body">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg">{name || "Your name"}</h3>
                <Badge tone={activeRole?.tone ?? "neutral"}>{activeRole?.label ?? role}</Badge>
              </div>
              <p className="mt-1 text-sm text-ink-500">
                {department?.name ?? hall?.name ?? "AMU community"}
              </p>
              <p className="pass-meta">
                {[hall?.shortName, department?.shortName, batchYear ? `Batch ${batchYear}` : null, city]
                  .filter(Boolean)
                  .join(" · ") || "Hall, department and city will appear here"}
              </p>
              {hall ? (
                <p className="pass-vibe">
                  <span className="h-2 w-2 rounded-full" style={{ background: hall.color }} aria-hidden />
                  {hall.vibe}
                </p>
              ) : null}
            </div>

            <div className="pass-foot">
              <span>Level 1 · Alig</span>
              <span className="pass-xp">+40 XP on arrival</span>
            </div>
          </div>

          <div className="card card-tight onboarding-next">
            <p className="text-xs font-semibold text-ink-700">What happens next</p>
            <ol className="next-list">
              <li>
                <span aria-hidden>1</span>
                Your profile is saved locally, so you can walk the map immediately.
              </li>
              <li>
                <span aria-hidden>2</span>
                Verification IDs sit in a reviewed queue. No automatic access is granted.
              </li>
              <li>
                <span aria-hidden>3</span>
                You start at Bab-e-Syed with 40 XP for joining and designing an avatar.
              </li>
              <li>
                <span aria-hidden>4</span>
                Hall XP counts toward the inter-hall leaderboard from your first quest.
              </li>
            </ol>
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

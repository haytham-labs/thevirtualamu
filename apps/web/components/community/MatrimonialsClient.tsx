"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  MATRIMONIAL_FIELDS,
  MATRIMONIAL_GUIDELINES,
  MATRIMONIALS,
  type MatrimonialProposal,
} from "@amu/config";
import { Badge, EmptyState, Stat } from "@amu/ui";
import { formatShortDate } from "@/lib/format";
import { readStoredArray, writeStoredArray } from "@/lib/local-store";
import { usePlayer } from "@/game-mechanics/usePlayer";

const PROPOSALS_KEY = "amu-aligs-matrimonials-v1";

function ProposalCard({ proposal }: { proposal: MatrimonialProposal }) {
  const [requested, setRequested] = useState(false);
  const pending = proposal.status === "pending";

  return (
    <article className="card card-hover flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg leading-snug">
            {proposal.postedByName}
            {proposal.local ? (
              <span className="ml-1.5 align-middle text-[10px] font-medium uppercase tracking-wide text-gold-600">
                you
              </span>
            ) : null}
          </h3>
          <p className="text-[11px] text-ink-400">
            Alig · {proposal.batchYear}
            {proposal.hall ? ` · ${proposal.hall}` : ""}
            {proposal.department ? ` · ${proposal.department}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {proposal.verified ? <Badge tone="verified">✓ Verified Alig</Badge> : null}
          {pending ? <Badge tone="gold">Pending review</Badge> : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
        <span className="badge badge-neutral">{proposal.profession}</span>
        <span className="badge badge-neutral">
          {proposal.city}, {proposal.country}
        </span>
        <span className="badge badge-neutral">{proposal.field}</span>
      </div>

      <p className="text-sm leading-relaxed text-ink-600">{proposal.about}</p>

      <div className="rounded-xl border border-sand-700/12 bg-sand-50/80 px-3 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sand-600">
          Looking for
        </p>
        <p className="mt-1 text-sm text-ink-600">{proposal.seeking}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {proposal.values.map((value) => (
          <span key={value} className="badge badge-neutral">
            {value}
          </span>
        ))}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-sand-700/10 pt-3">
        <span className="text-[11px] text-ink-400">
          {pending ? "Awaiting the Alumni Office" : `Posted ${formatShortDate(proposal.postedAt)}`}
        </span>
        {pending ? (
          <span className="text-[11px] font-medium text-sand-600">Usually reviewed in 48h</span>
        ) : requested ? (
          <span role="status" className="text-[11px] font-medium text-sand-700">
            ✓ Request noted — the Alumni Office will reach out
          </span>
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setRequested(true)}
          >
            Request an introduction
          </button>
        )}
      </div>
    </article>
  );
}

export function MatrimonialsClient() {
  const { profile, actions } = usePlayer();
  const [localProposals, setLocalProposals] = useState<MatrimonialProposal[]>([]);
  const [field, setField] = useState<string>("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    batchYear: "",
    hall: "",
    department: "",
    city: "",
    country: "India",
    profession: "",
    field: MATRIMONIAL_FIELDS[0] ?? "Medicine",
    about: "",
    seeking: "",
    values: "",
  });

  useEffect(() => {
    setLocalProposals(readStoredArray<MatrimonialProposal>(PROPOSALS_KEY));
  }, []);

  const proposals = useMemo(() => {
    const term = query.trim().toLowerCase();
    return [...localProposals, ...MATRIMONIALS].filter((proposal) => {
      if (field !== "all" && proposal.field !== field) return false;
      if (verifiedOnly && !proposal.verified) return false;
      if (!term) return true;
      return [
        proposal.postedByName,
        proposal.city,
        proposal.country,
        proposal.profession,
        proposal.hall ?? "",
        proposal.department ?? "",
        proposal.about,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [field, localProposals, query, verifiedOnly]);

  const live = [...localProposals, ...MATRIMONIALS].filter(
    (proposal) => proposal.status !== "pending",
  );
  const cities = new Set(live.map((proposal) => proposal.city)).size;

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !form.name.trim() ||
      !form.city.trim() ||
      !form.profession.trim() ||
      !form.about.trim() ||
      !form.seeking.trim()
    ) {
      return;
    }

    const proposal: MatrimonialProposal = {
      id: `rishta-local-${Date.now()}`,
      postedByName: form.name.trim(),
      batchYear: Number(form.batchYear) || new Date().getFullYear(),
      hall: form.hall.trim() || undefined,
      department: form.department.trim() || undefined,
      city: form.city.trim(),
      country: form.country.trim() || "India",
      profession: form.profession.trim(),
      field: form.field,
      about: form.about.trim(),
      seeking: form.seeking.trim(),
      values: form.values
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean)
        .slice(0, 5),
      verified: false,
      postedAt: new Date().toISOString(),
      status: "pending",
      local: true,
    };

    const next = [proposal, ...localProposals];
    setLocalProposals(next);
    writeStoredArray(PROPOSALS_KEY, next);
    actions.awardXp(25, "Submitted a matrimonial proposal for review");
    setForm({
      name: profile?.name.split(" ")[0] ?? "",
      batchYear: profile?.batchYear ? String(profile.batchYear) : "",
      hall: "",
      department: "",
      city: profile?.city ?? "",
      country: profile?.country ?? "India",
      profession: "",
      field: MATRIMONIAL_FIELDS[0] ?? "Medicine",
      about: "",
      seeking: "",
      values: "",
    });
    setNotice(
      "Submitted to the Alumni Office · +25 XP. Your proposal is private until it is reviewed.",
    );
    document.getElementById("rishta-board")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => setNotice(null), 8000);
  }

  return (
    <div className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">The Rishta Board · reviewed by the Alumni Office</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">
            Proposals from the Alig community.
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Matrimonial proposals from alumni and their families, shared with consent and
            reviewed before they appear. No photographs and no direct contact — every
            introduction is arranged privately, with both families in the loop.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/campus?zone=admin-block" className="chip">
            <span aria-hidden>◆</span> Alumni Office
          </Link>
          <Link href="/thoughts" className="chip">
            <span aria-hidden>✎</span> The Chowk
          </Link>
          <Link href="/directory" className="chip">
            <span aria-hidden>☰</span> Find an Alig
          </Link>
        </div>
      </div>

      <div className="my-6 grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat value={`${live.length}`} label="Live proposals" />
        <Stat value={`${live.filter((proposal) => proposal.verified).length}`} label="Verified Aligs" />
        <Stat value={`${cities}`} label="Cities represented" />
        <Stat value={`${MATRIMONIAL_FIELDS.length}`} label="Professions" hint="Medicine to civil services" />
      </div>

      <section className="panel-dark mb-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="hud-sub">How the board works</span>
          <span className="badge badge-gold">Privacy first</span>
        </div>
        <ul className="mt-3 grid gap-2 text-sm text-sand-300 sm:grid-cols-2">
          {MATRIMONIAL_GUIDELINES.map((guideline) => (
            <li key={guideline} className="flex gap-2">
              <span className="mt-0.5 text-gold-400" aria-hidden>
                ✦
              </span>
              {guideline}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="rishta-search">
          Search proposals
        </label>
        <input
          id="rishta-search"
          className="input max-w-xs"
          placeholder="Search city, profession or hall…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button
          type="button"
          className="chip"
          data-active={field === "all" && !verifiedOnly}
          onClick={() => {
            setField("all");
            setVerifiedOnly(false);
          }}
        >
          All proposals
        </button>
        <button
          type="button"
          className="chip"
          data-active={verifiedOnly}
          onClick={() => setVerifiedOnly((current) => !current)}
        >
          <span aria-hidden>✓</span> Verified only
        </button>
        {MATRIMONIAL_FIELDS.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            data-active={field === item}
            onClick={() => setField((current) => (current === item ? "all" : item))}
          >
            {item}
          </button>
        ))}
      </div>

      <section id="rishta-board" className="page-section scroll-mt-24">
        {proposals.length === 0 ? (
          <EmptyState
            glyph="♡"
            title="No proposals match that search"
            description="Try a different city or profession, or clear the filters to see every reviewed proposal."
            action={
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setQuery("");
                  setField("all");
                  setVerifiedOnly(false);
                }}
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <ul className="grid-cards list-none p-0">
            {proposals.map((proposal) => (
              <li key={proposal.id}>
                <ProposalCard proposal={proposal} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Post a proposal · +25 XP</p>
            <h2 className="section-title">Let the office make the introduction.</h2>
            <p className="section-description">
              Share what matters, not your contact details. The Alumni Office reviews every
              submission, then arranges a private introduction when both sides agree.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="card grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="field">
              <span className="field-label">Name (first name + initial) *</span>
              <input
                className="input"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Ayesha S."
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Batch year</span>
              <input
                className="input"
                type="number"
                min={1950}
                max={2030}
                value={form.batchYear}
                onChange={(event) => update("batchYear", event.target.value)}
                placeholder="2017"
              />
            </label>
            <label className="field">
              <span className="field-label">Hall / NRSC</span>
              <input
                className="input"
                value={form.hall}
                onChange={(event) => update("hall", event.target.value)}
                placeholder="Abdullah Hall"
              />
            </label>
            <label className="field">
              <span className="field-label">Department or course</span>
              <input
                className="input"
                value={form.department}
                onChange={(event) => update("department", event.target.value)}
                placeholder="Economics"
              />
            </label>
            <label className="field">
              <span className="field-label">City *</span>
              <input
                className="input"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                placeholder="Dubai"
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Country</span>
              <input
                className="input"
                value={form.country}
                onChange={(event) => update("country", event.target.value)}
                placeholder="UAE"
              />
            </label>
            <label className="field">
              <span className="field-label">Profession *</span>
              <input
                className="input"
                value={form.profession}
                onChange={(event) => update("profession", event.target.value)}
                placeholder="Financial analyst"
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Field</span>
              <select
                className="select"
                value={form.field}
                onChange={(event) => update("field", event.target.value)}
              >
                {MATRIMONIAL_FIELDS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Values (comma separated)</span>
              <input
                className="input"
                value={form.values}
                onChange={(event) => update("values", event.target.value)}
                placeholder="Family, Books, Travel"
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">About the Alig *</span>
            <textarea
              className="textarea"
              value={form.about}
              onChange={(event) => update("about", event.target.value)}
              placeholder="A short, warm introduction — what you do, where you are, and what makes you an Alig."
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Looking for *</span>
            <textarea
              className="textarea"
              value={form.seeking}
              onChange={(event) => update("seeking", event.target.value)}
              placeholder="The kind of partner and life you hope to build. Keep it respectful and specific."
              required
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-xl text-xs text-ink-500">
              By submitting you confirm the proposal is your own, or that you have the
              consent of the Alig it describes. Nothing is published until the Alumni Office
              has reviewed it.
            </p>
            <button type="submit" className="btn btn-primary">
              Submit for review · +25 XP
            </button>
          </div>

          {notice ? (
            <p
              role="status"
              className="rounded-xl border border-gold-500/30 bg-gold-200/30 px-3 py-2 text-xs text-ink-700"
            >
              {notice}
            </p>
          ) : null}
        </form>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  HALLS_BY_ID,
  LANDMARKS_BY_ID,
  THOUGHTS,
  THOUGHT_MOOD_GLYPH,
  THOUGHT_MOOD_LABEL,
  THOUGHT_SPOTS,
  type ThoughtMood,
  type ThoughtPost,
} from "@amu/config";
import { Badge, EmptyState, Stat } from "@amu/ui";
import { formatShortDate } from "@/lib/format";
import { readStoredArray, readStoredSet, writeStoredArray, writeStoredSet } from "@/lib/local-store";
import { usePlayer } from "@/game-mechanics/usePlayer";

const POSTS_KEY = "amu-aligs-thoughts-v1";
const HEARTS_KEY = "amu-aligs-thought-hearts-v1";
const MOODS = Object.keys(THOUGHT_MOOD_LABEL) as ThoughtMood[];

const ROLE_META: Record<string, string> = {
  student: "Student",
  alumni: "Alumni",
  faculty: "Faculty",
  staff: "Staff",
  affiliate: "Affiliate",
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ThoughtsClient({ initialPlace }: { initialPlace?: string }) {
  const { profile, level, actions } = usePlayer();
  const [localPosts, setLocalPosts] = useState<ThoughtPost[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [mood, setMood] = useState<ThoughtMood | "all">("all");
  const [body, setBody] = useState("");
  const [place, setPlace] = useState(
    initialPlace && THOUGHT_SPOTS.some((spot) => spot.landmarkId === initialPlace)
      ? initialPlace
      : "",
  );
  const [formMood, setFormMood] = useState<ThoughtMood>("reflective");
  const [anonymous, setAnonymous] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setLocalPosts(readStoredArray<ThoughtPost>(POSTS_KEY));
    setLiked(readStoredSet(HEARTS_KEY));
  }, []);

  const posts = useMemo(
    () => [...localPosts, ...THOUGHTS].filter((post) => mood === "all" || post.mood === mood),
    [localPosts, mood],
  );

  const hearts = useMemo(
    () =>
      [...localPosts, ...THOUGHTS].reduce(
        (total, post) => total + post.hearts + (liked.has(post.id) ? 1 : 0),
        0,
      ),
    [localPosts, liked],
  );

  const spots = THOUGHT_SPOTS.map((spot) => ({
    ...spot,
    landmark: LANDMARKS_BY_ID[spot.landmarkId],
    count: [...localPosts, ...THOUGHTS].filter((post) => post.landmarkId === spot.landmarkId)
      .length,
  })).filter((spot) => spot.landmark);

  function chooseSpot(landmarkId: string) {
    setPlace(landmarkId);
    const node = document.getElementById("thought-body");
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => node?.focus(), 350);
  }

  function toggleHeart(post: ThoughtPost) {
    const next = new Set(liked);
    if (next.has(post.id)) next.delete(post.id);
    else next.add(post.id);
    setLiked(next);
    writeStoredSet(HEARTS_KEY, next);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = body.trim();
    if (!text || !place) return;

    const authorName = anonymous ? "Anonymous Alig" : profile?.name ?? "Guest Alig";
    const authorMeta = anonymous
      ? "Posted anonymously"
      : profile
        ? `${ROLE_META[profile.role] ?? "Alig"}${
            profile.batchYear ? ` · ${profile.batchYear}` : ""
          }`
        : "Guest Alig";
    const hall = !anonymous && profile?.hallId ? HALLS_BY_ID[profile.hallId]?.name : undefined;

    const post: ThoughtPost = {
      id: `thought-local-${Date.now()}`,
      authorName,
      authorMeta,
      hall,
      landmarkId: place,
      mood: formMood,
      body: text,
      postedAt: new Date().toISOString(),
      hearts: 0,
      replies: 0,
      local: true,
    };

    const next = [post, ...localPosts];
    setLocalPosts(next);
    writeStoredArray(POSTS_KEY, next);
    actions.awardXp(10, "Posted a thought to the Chowk");
    setBody("");
    setNotice(
      `Posted to ${LANDMARKS_BY_ID[place]?.shortLabel ?? "the Chowk"} · +10 XP${
        anonymous ? " · your name stays hidden" : ""
      }`,
    );
    window.setTimeout(() => setNotice(null), 6000);
  }

  const total = localPosts.length + THOUGHTS.length;
  const places = new Set([...localPosts, ...THOUGHTS].map((post) => post.landmarkId)).size;

  return (
    <div className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">The Chowk · campus thoughts</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">
            What&apos;s on your mind, Alig?
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Short thoughts pinned to the places that made them — Duck Point at dusk, the
            library at 2 a.m., a bench outside Sheru&apos;s. Post a line, leave a heart, or
            just read what the campus is thinking.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/campus?zone=duck-point" className="chip">
            <span aria-hidden>◈</span> Walk to Duck Point
          </Link>
          <Link href="/events#memory-wall" className="chip">
            <span aria-hidden>▤</span> Memory Wall
          </Link>
          <Link href="/matrimonials" className="chip">
            <span aria-hidden>♡</span> Rishta Board
          </Link>
        </div>
      </div>

      <div className="my-6 grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat value={`${total}`} label="Thoughts on the wall" />
        <Stat value={`${places}`} label="Places talking" hint="Pinned to real campus spots" />
        <Stat value={`${hearts}`} label="Hearts left" />
        <Stat value={`L${level.level}`} label="Your Alig level" hint={`${profile?.name ?? "Guest Alig"}`} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={submit} className="card flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl">Post a thought</h2>
            <Badge tone="gold">+10 XP</Badge>
          </div>
          <label className="field">
            <span className="sr-only">Your thought</span>
            <textarea
              id="thought-body"
              className="textarea"
              maxLength={280}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="A line from the steps, a memory from the reading room, an argument you still haven't settled…"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span className="field-label">Pin it to a place</span>
              <select
                className="select"
                value={place}
                onChange={(event) => setPlace(event.target.value)}
                required
              >
                <option value="">Choose a campus spot</option>
                {spots.map((spot) => (
                  <option key={spot.landmarkId} value={spot.landmarkId}>
                    {spot.landmark.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Mood</span>
              <select
                className="select"
                value={formMood}
                onChange={(event) => setFormMood(event.target.value as ThoughtMood)}
              >
                {MOODS.map((item) => (
                  <option key={item} value={item}>
                    {THOUGHT_MOOD_GLYPH[item]} {THOUGHT_MOOD_LABEL[item]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-ink-500">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
              />
              Post anonymously
            </label>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-ink-400">{body.length}/280</span>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={!body.trim() || !place}
              >
                Post to the Chowk
              </button>
            </div>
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

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl">Thought spots</h2>
            <span className="text-[11px] italic text-ink-400">pick a place, start a thought</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {spots.map((spot) => (
              <button
                key={spot.landmarkId}
                type="button"
                onClick={() => chooseSpot(spot.landmarkId)}
                className="card card-tight card-hover text-left"
              >
                <p className="eyebrow">{spot.landmark.shortLabel}</p>
                <p className="mt-1 text-sm leading-snug text-ink-600">{spot.prompt}</p>
                <p className="mt-2 flex items-center justify-between text-[11px] text-ink-400">
                  <span>
                    {spot.count} {spot.count === 1 ? "thought" : "thoughts"}
                  </span>
                  <span className="font-semibold text-sand-600">Post here →</span>
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">From the wall</p>
            <h2 className="section-title">The campus, in its own words.</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className="chip"
              data-active={mood === "all"}
              onClick={() => setMood("all")}
            >
              All thoughts
            </button>
            {MOODS.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                data-active={mood === item}
                onClick={() => setMood(item)}
              >
                <span aria-hidden className="mr-1">
                  {THOUGHT_MOOD_GLYPH[item]}
                </span>
                {THOUGHT_MOOD_LABEL[item]}
              </button>
            ))}
          </div>
        </div>

        {posts.length === 0 ? (
          <EmptyState
            glyph="✎"
            title="No thoughts in this mood yet"
            description="The wall is quiet for now. Be the first to pin a line to a campus place."
            action={
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMood("all")}>
                See every thought
              </button>
            }
          />
        ) : (
          <ul className="grid-cards list-none p-0">
            {posts.map((post) => {
              const landmark = LANDMARKS_BY_ID[post.landmarkId];
              const isLiked = liked.has(post.id);
              return (
                <li key={post.id}>
                  <article className="card card-hover flex h-full flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="grid h-9 w-9 flex-none place-items-center rounded-full bg-sand-100 font-display text-sm text-sand-700"
                          aria-hidden
                        >
                          {initials(post.authorName)}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-800">
                            {post.authorName}
                            {post.local ? (
                              <span className="ml-1.5 align-middle text-[10px] font-medium uppercase tracking-wide text-gold-600">
                                you
                              </span>
                            ) : null}
                          </p>
                          <p className="text-[11px] text-ink-400">
                            {post.authorMeta}
                            {post.hall ? ` · ${post.hall}` : ""}
                          </p>
                        </div>
                      </div>
                      <Badge tone="neutral">
                        {THOUGHT_MOOD_GLYPH[post.mood]} {THOUGHT_MOOD_LABEL[post.mood]}
                      </Badge>
                    </div>

                    <p className="text-[15px] leading-relaxed text-ink-700">{post.body}</p>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-sand-700/10 pt-3">
                      {landmark ? (
                        <Link href={`/campus?zone=${landmark.id}`} className="chip">
                          <span aria-hidden>◆</span> {landmark.shortLabel}
                        </Link>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-3 text-xs text-ink-500">
                        <button
                          type="button"
                          onClick={() => toggleHeart(post)}
                          aria-pressed={isLiked}
                          aria-label={isLiked ? "Remove heart" : "Leave a heart"}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 transition ${
                            isLiked
                              ? "border-sand-500/40 bg-sand-100 text-sand-700"
                              : "border-transparent hover:bg-sand-100/70"
                          }`}
                        >
                          <span aria-hidden>{isLiked ? "♥" : "♡"}</span>
                          {post.hearts + (isLiked ? 1 : 0)}
                        </button>
                        <span>
                          <span aria-hidden>◌</span> {post.replies}
                        </span>
                        <span className="text-ink-300">
                          {post.local ? "Just now" : formatShortDate(post.postedAt)}
                        </span>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

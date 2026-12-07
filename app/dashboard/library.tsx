"use client";

import Link from "next/link";
import { useState } from "react";
import { catalog, tracks, isDrill } from "@/lib/catalog";
import { useProgress } from "@/lib/progress";

export default function Library({ initialTrack }: { initialTrack?: string }) {
  const [track, setTrack] = useState(
    tracks.find((t) => t === initialTrack) ?? "All",
  );
  const [search, setSearch] = useState("");
  const [review, setReview] = useState(false);
  const { answers, ready, warning } = useProgress();
  const status = (q: (typeof catalog)[number]) =>
    answers[q.id] === undefined
      ? "Unattempted"
      : isDrill(q)
        ? "Self-solved"
        : answers[q.id] === q.answer
          ? "Correct"
          : "Review";
  const visible = catalog.filter(
    (q) =>
      (track === "All" || q.track === track) &&
      (!review || status(q) === "Review") &&
      (q.title + " " + q.topic)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <main className="wrap">
      <h1>Practice library</h1>
      <p>
        {ready ? Object.keys(answers).length : "…"} of {catalog.length}{" "}
        exercises attempted · Progress saved in this browser
      </p>
      {warning && <p role="status">{warning}</p>}
      <div className="filters">
        <label>
          Track
          <select value={track} onChange={(e) => setTrack(e.target.value)}>
            {["All", ...tracks].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Find an exercise
          <input
            type="search"
            placeholder="Search title or topic"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label className="inline">
          <input
            type="checkbox"
            checked={review}
            onChange={(e) => setReview(e.target.checked)}
          />{" "}
          Missed questions
        </label>
      </div>
      <p aria-live="polite">
        {visible.length} {visible.length === 1 ? "exercise" : "exercises"}
      </p>
      <ul className="list">
        {visible.map((q) => (
          <li key={q.id}>
            <Link href={`/practice/${q.id}`}>
              <div>
                <small>
                  {q.track} / {q.topic}
                  {isDrill(q) && ` / ${q.level}`}
                </small>
                <strong>{q.title}</strong>
              </div>
              <span>{ready ? status(q) : "…"} →</span>
            </Link>
          </li>
        ))}
      </ul>
      {!visible.length && (
        <p>
          Try a different track or search term, or turn off the missed-question
          filter.
        </p>
      )}
    </main>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { catalog, tracks, isDrill } from "@/lib/catalog";
import { useProgress } from "@/lib/progress";

const searchIndex = catalog.map((question) => ({
  question,
  keywords: [
    question.title,
    question.topic,
    question.track,
    isDrill(question) ? question.level : "",
  ].join(" ").toLowerCase(),
}));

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
  const terms = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = searchIndex.filter(
    ({ question: q, keywords }) =>
      (track === "All" || q.track === track) &&
      (!review || status(q) === "Review") &&
      terms.every((term) => keywords.includes(term)),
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
            placeholder="Search title, topic, track or level"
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
        {visible.map(({ question: q }) => (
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

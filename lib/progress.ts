"use client";

import { useEffect, useState } from "react";
import { auth, useAccount } from "./account";
import { catalog, isDrill, isSql } from "./catalog";

const key = "openflow.practice.v1";
type Answers = Record<string, number | true>;

function readAnswers(): Answers {
  const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
  return validAnswers(saved);
}

function validAnswers(saved: unknown): Answers {
  const answers: Answers = {};
  if (!saved || typeof saved !== "object") return answers;
  for (const q of catalog) {
    const value = (saved as Record<string, unknown>)[q.id];
    // Self-solved exercises store `true`; multiple-choice entries store the
    // chosen index. A query-writing exercise has no options, so it is graded the
    // same way as a drill.
    if (isDrill(q) || isSql(q)) {
      if (value === true) answers[q.id] = true;
    } else if (
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= 0 &&
      value < q.options.length
    ) {
      answers[q.id] = value;
    }
  }
  return answers;
}

export function useProgress() {
  const { user, loading } = useAccount();
  const learner = user?.id;
  const [retry, setRetry] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  useEffect(() => {
    if (loading) return;
    if (learner && auth) {
      let active = true;
      setReady(false);
      setWarning("");
      auth.from("practice_answers").select("exercise_id,answer").eq("learner_id", learner)
        .then(({ data, error }) => {
          if (!active) return;
          if (error) { setWarning("Could not load your saved progress."); return; }
          setAnswers(validAnswers(Object.fromEntries(data.map(row => [row.exercise_id, row.answer]))));
          setReady(true);
        });
      return () => { active = false; };
    }
    function sync() {
      try {
        setAnswers(readAnswers());
      } catch {
        setWarning("Saved progress is unavailable in this browser.");
      }
      setReady(true);
    }
    sync();
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key === key) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [learner, loading, retry]);
  async function record(id: string, value?: number | true) {
    if (!ready) return;
    if (learner && auth) {
      setReady(false);
      const table = auth.from("practice_answers");
      const { error } = value === undefined
        ? await table.delete().eq("learner_id", learner).eq("exercise_id", id)
        : await table.upsert({ learner_id: learner, exercise_id: id, answer: value });
      if (error) setWarning("Could not save this answer. Please try again.");
      else {
        setWarning("");
        setAnswers(previous => {
          const next = { ...previous };
          if (value === undefined) delete next[id];
          else next[id] = value;
          return next;
        });
      }
      setReady(true);
      return;
    }
    let latest = answers;
    try {
      latest = readAnswers();
    } catch {
      /* Use this page's progress. */
    }
    const next = { ...latest };
    if (value === undefined) delete next[id];
    else next[id] = value;
    setAnswers(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setWarning(
        "Progress is available for this page only. Browser storage is unavailable.",
      );
    }
  }
  return { answers, ready, record, warning, retryLoad: () => setRetry(n => n + 1) };
}

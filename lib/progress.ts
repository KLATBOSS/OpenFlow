"use client";

import { useEffect, useState } from "react";
import { catalog, isDrill } from "./catalog";

const key = "openflow.practice.v1";
type Answers = Record<string, number | true>;

function readAnswers(): Answers {
  const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
  const answers: Answers = {};
  if (!saved || typeof saved !== "object") return answers;
  for (const q of catalog) {
    const value = (saved as Record<string, unknown>)[q.id];
    if (
      isDrill(q)
        ? value === true
        : typeof value === "number" &&
          Number.isInteger(value) &&
          value >= 0 &&
          value < q.options.length
    ) {
      answers[q.id] = value as number | true;
    }
  }
  return answers;
}

export function useProgress() {
  const [answers, setAnswers] = useState<Answers>({});
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  useEffect(() => {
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
  }, []);
  function record(id: string, value?: number | true) {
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
  return { answers, ready, record, warning };
}

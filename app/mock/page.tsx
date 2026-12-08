"use client";

import { useEffect, useState } from "react";
import { quizzes, type Quiz } from "@/lib/catalog";

import { useAccount } from "@/lib/account";
const duration = 8 * 60 * 1000;
type Session = {
  ids: string[];
  end: number;
  answers: Record<string, number>;
  finished: boolean;
};

function draw(pool: Quiz[]) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 3).map((q) => q.id);
}

function restore(key: string): Session | null {
  const raw = sessionStorage.getItem(key);
  if (!raw) return null;
  const s = JSON.parse(raw);
  if (
    !s ||
    !Array.isArray(s.ids) ||
    s.ids.length !== 6 ||
    new Set(s.ids).size !== 6 ||
    !s.ids.every((id: unknown) => quizzes.some((q) => q.id === id)) ||
    !Number.isFinite(s.end) ||
    typeof s.finished !== "boolean" ||
    !s.answers ||
    typeof s.answers !== "object" ||
    Array.isArray(s.answers)
  )
    return null;
  for (const [id, value] of Object.entries(s.answers)) {
    const q = quizzes.find((q) => q.id === id);
    if (
      !s.ids.includes(id) ||
      !q ||
      typeof value !== "number" ||
      !Number.isInteger(value) ||
      value < 0 ||
      value >= q.options.length
    )
      return null;
  }
  return s;
}

export default function Mock() {
  const { user, loading } = useAccount();
  const key = user ? `openflow.mock.v1.${user.id}` : "openflow.mock.v1";
  const [session, setSession] = useState<Session | null>(null);
  const [now, setNow] = useState(0);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  useEffect(() => {
    if (loading) return;
    try {
      setSession(restore(key));
    } catch {
      setWarning("Session storage is unavailable or unreadable.");
    }
    setNow(Date.now());
    setReady(true);
  }, [key, loading]);
  const active = session !== null && !session.finished && now < session.end;
  useEffect(() => {
    if (!active) return;
    const clock = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(clock);
  }, [active]);
  function save(s: Session) {
    setSession(s);
    try {
      sessionStorage.setItem(key, JSON.stringify(s));
    } catch {
      setWarning("Keep this page open. This browser could not save the mock.");
    }
  }
  function start() {
    const time = Date.now();
    setNow(time);
    save({
      ids: [
        ...draw(quizzes.filter((q) => q.track === "Aptitude")),
        ...draw(quizzes.filter((q) => q.track === "CS fundamentals")),
      ],
      end: time + duration,
      answers: {},
      finished: false,
    });
  }
  function choose(id: string, value: number) {
    if (!session || session.finished) return;
    const time = Date.now();
    setNow(time);
    if (time >= session.end) return;
    save({ ...session, answers: { ...session.answers, [id]: value } });
  }
  const questions =
    session?.ids.map((id) => quizzes.find((q) => q.id === id)!) ?? [];
  const seconds = session
    ? Math.max(0, Math.ceil((session.end - now) / 1000))
    : 0;
  const score = questions.filter(
    (q) => session?.answers[q.id] === q.answer,
  ).length;
  return (
    <main className="wrap narrow">
      <h1>Placement mock</h1>
      {warning && <p role="status">{warning}</p>}
      {!ready ? (
        <p>Loading session…</p>
      ) : !session ? (
        <>
          <p>
            Three aptitude questions and three CS questions. You have eight
            minutes. Each correct answer earns one point. Unanswered questions
            earn zero.
          </p>
          <button onClick={start}>Begin mock</button>
        </>
      ) : (
        <>
          {active ? (
            <div className="clock">
              <strong>Time remaining</strong>{" "}
              <span>
                {Math.floor(seconds / 60)}:
                {String(seconds % 60).padStart(2, "0")}
              </span>
            </div>
          ) : (
            <section className="feedback" aria-live="polite">
              <h2>
                Your score · {score} / {questions.length}
              </h2>
              <p>
                {Object.keys(session.answers).length} questions answered. Review
                your responses below.
              </p>
              <button onClick={start}>Start another mock</button>
            </section>
          )}
          {questions.map((q, index) => (
            <section className="mock-item" key={q.id}>
              <small>
                {index + 1} of 6 · {q.topic}
              </small>
              <h2>{q.title}</h2>
              <p>{q.prompt}</p>
              {active ? (
                <fieldset>
                  <legend>Choose one answer</legend>
                  {q.options.map((option, i) => (
                    <label key={option} className="option">
                      <input
                        type="radio"
                        name={q.id}
                        checked={session.answers[q.id] === i}
                        onChange={() => choose(q.id, i)}
                      />
                      {option}
                    </label>
                  ))}
                </fieldset>
              ) : (
                <>
                  <p>
                    Your answer ·{" "}
                    {q.options[session.answers[q.id]] ?? "Unanswered"}
                  </p>
                  <strong>Correct answer · {q.options[q.answer]}</strong>
                  <p>{q.explanation}</p>
                </>
              )}
            </section>
          ))}
          {active && (
            <button onClick={() => save({ ...session, finished: true })}>
              Finish and review
            </button>
          )}
        </>
      )}
    </main>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { isDrill, isSql, type Question } from "@/lib/catalog";
import { useProgress } from "@/lib/progress";

export default function Exercise({ q, next }: { q: Question; next?: string }) {
  const { answers, ready, record, warning, retryLoad } = useProgress();
  const [choice, setChoice] = useState<number | null>(null);
  const saved = answers[q.id];
  return (
    <main className="wrap narrow">
      <Link
        className="back"
        href={`/dashboard?track=${encodeURIComponent(q.track)}`}
      >
        ← {q.track} library
      </Link>
      <small>
        {q.topic}
        {isDrill(q) ? " · " + q.level : ""}
      </small>
      <h1>{q.title}</h1>
      <p className="prompt">{q.prompt}</p>
      {isDrill(q) ? (
        <>
          <h2>Test cases</h2>
          <table>
            <thead>
              <tr>
                <th>Arguments (JSON)</th>
                <th>Expected return</th>
              </tr>
            </thead>
            <tbody>
              {q.examples.map(([args, out], i) => (
                <tr key={i}>
                  <td>
                    <code>{JSON.stringify(args)}</code>
                  </td>
                  <td>
                    <code>{JSON.stringify(out)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <details>
            <summary>Hint</summary>
            <p>{q.hint}</p>
          </details>
          <details>
            <summary>Python solution and complexity</summary>
            <p>{q.explanation}</p>
            <pre>
              <code>{q.code}</code>
            </pre>
            <p>{q.complexity}</p>
          </details>
          <p>
            Implement <code>solve</code> in your editor and check the examples
            before marking this exercise solved.
          </p>
          <button
            disabled={!ready}
            onClick={() => record(q.id, saved ? undefined : true)}
          >
            {saved ? "Undo self-solved" : "Mark self-solved"}
          </button>
        </>
      ) : isSql(q) ? (
        <>
          <h2>Fixture</h2>
          <p>
            Run both statements against an empty SQLite database, then write one
            query on top of them.
          </p>
          <pre>
            <code>{q.schema}</code>
          </pre>
          <pre>
            <code>{q.rows}</code>
          </pre>
          <h2>Expected result</h2>
          <table>
            <thead>
              <tr>
                {q.columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.expected.map((row, i) => (
                <tr key={i}>
                  {q.columns.map((column, j) => (
                    <td key={column}>
                      <code>{row[j] === null ? "NULL" : String(row[j])}</code>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Rows are compared in the order shown, and column order has to match.
            A NULL in the fixture is a missing value, not a small one.
          </p>
          <details>
            <summary>Reference query and explanation</summary>
            <pre>
              <code>{q.referenceSql}</code>
            </pre>
            <p>{q.explanation}</p>
          </details>
          <p>
            Write your query against the fixture and compare it with the expected
            rows before marking this exercise solved. Any form that returns the
            same rows in the same order counts, so the reference query is one
            answer rather than the answer.
          </p>
          <button
            disabled={!ready}
            onClick={() => record(q.id, saved ? undefined : true)}
          >
            {saved ? "Undo self-solved" : "Mark self-solved"}
          </button>
        </>
      ) : (
        <>
          <fieldset disabled={!ready || saved !== undefined}>
            <legend>Choose one answer</legend>
            {q.options.map((option, i) => (
              <label className="option" key={option}>
                <input
                  type="radio"
                  name="answer"
                  checked={(saved ?? choice) === i}
                  onChange={() => setChoice(i)}
                />
                {option}
              </label>
            ))}
          </fieldset>
          {saved === undefined ? (
            <button
              disabled={!ready || choice === null}
              onClick={() => choice !== null && record(q.id, choice)}
            >
              Check answer
            </button>
          ) : (
            <section aria-live="polite" className="feedback">
              <h2>{saved === q.answer ? "Correct" : "Review this question"}</h2>
              <strong>Answer · {q.options[q.answer]}</strong>
              <p>{q.explanation}</p>
              <button
                disabled={!ready}
                className="secondary"
                onClick={() => {
                  setChoice(null);
                  record(q.id);
                }}
              >
                Try again
              </button>
            </section>
          )}
        </>
      )}
      {warning && <p role="status">{warning} {!ready && <button onClick={retryLoad}>Retry</button>}</p>}
      <footer>
        {next ? (
          <Link href={`/practice/${next}`}>Next exercise →</Link>
        ) : (
          <Link href="/dashboard">Back to practice library →</Link>
        )}
      </footer>
    </main>
  );
}

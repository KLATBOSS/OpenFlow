import Link from "next/link";
import { catalog, tracks } from "@/lib/catalog";

export default function Home() {
  return (
    <main className="wrap">
      <section className="intro">
        <h1>
          Placement practice<span>.</span>
        </h1>
        <p>
          Work through coding problems, solve aptitude questions, and revise the
          CS concepts behind technical interviews.
        </p>
        <Link className="primary" href="/dashboard">
          Open practice library →
        </Link>
      </section>
      <section aria-label="Practice tracks" className="cards">
        {tracks.map((track) => {
          const questions = catalog.filter((q) => q.track === track);
          return (
            <Link
              className="card"
              href={`/dashboard?track=${encodeURIComponent(track)}`}
              key={track}
            >
              <small>{questions.length} exercises</small>
              <h2>{track}</h2>
              <p>
                {track === "DSA"
                  ? "Coding prompts, edge cases, Python solutions and complexity."
                  : track === "Aptitude"
                    ? "Quantitative, logical and verbal questions with worked answers."
                    : "Interview questions on SQL, databases, operating systems, networks and OOP."}
              </p>
              <strong>Practice →</strong>
            </Link>
          );
        })}
      </section>
      <section className="strip">
        <div>
          <h2>Placement mock</h2>
          <p>
            Six questions from aptitude and CS fundamentals. Eight minutes.
            Review every answer afterward.
          </p>
        </div>
        <Link className="secondary" href="/mock">
          Start a mock →
        </Link>
      </section>
    </main>
  );
}

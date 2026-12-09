import dsa from "../content/dsa.json";
import aptitude from "../content/aptitude.json";
import fundamentals from "../content/cs.json";

export type Drill = (typeof dsa)[number];
export type Quiz = (typeof aptitude)[number];

/**
 * CS fundamentals carries two shapes: a multiple-choice entry and a
 * query-writing entry that ships its own SQLite fixture. Splitting them here
 * keeps `options` off the SQL entries instead of pretending every CS question
 * has four answers.
 */
type Fundamental = (typeof fundamentals)[number];
export type SqlExercise = Extract<Fundamental, { referenceSql: string }>;
export type CsQuiz = Exclude<Fundamental, SqlExercise>;
export type MultipleChoice = Quiz | CsQuiz;
export type Question = Drill | MultipleChoice | SqlExercise;

export const tracks = ["DSA", "Aptitude", "CS fundamentals"] as const;
export const catalog: Question[] = [...dsa, ...aptitude, ...fundamentals];

/**
 * Only entries that can be graded without running anything are drawable in the
 * timed mock, so a query-writing exercise never lands in a multiple-choice
 * attempt.
 */
export const quizzes: MultipleChoice[] = [...aptitude, ...fundamentals].filter(
  (item): item is MultipleChoice => "options" in item,
);

export function isDrill(q: Question): q is Drill {
  return "code" in q;
}

export function isSql(q: Question): q is SqlExercise {
  return "referenceSql" in q;
}

export function isMultipleChoice(q: Question): q is MultipleChoice {
  return "options" in q;
}

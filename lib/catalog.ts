import dsa from "../content/dsa.json";
import aptitude from "../content/aptitude.json";
import fundamentals from "../content/cs.json";

export type Drill = (typeof dsa)[number];
export type Quiz = (typeof aptitude)[number];
export type Question = Drill | Quiz;
export const tracks = ["DSA", "Aptitude", "CS fundamentals"] as const;
export const catalog: Question[] = [...dsa, ...aptitude, ...fundamentals];
export const quizzes = [...aptitude, ...fundamentals];
export function isDrill(q: Question): q is Drill {
  return "code" in q;
}

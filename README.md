# OpenFlow

OpenFlow is an MIT-licensed placement practice platform built with Next.js, React and TypeScript. Students can practice by topic, review mistakes, and take a timed mock. No account or API key is required.

| Track | First release |
| --- | --- |
| DSA | 10 coding exercises covering hash maps, two pointers, sliding windows, binary search, stacks, intervals, graphs, dynamic programming, trees and heaps. Each has examples, a hint, a Python reference solution and complexity analysis. |
| Aptitude | 12 quantitative, logical and verbal questions with worked answers. |
| CS fundamentals | 8 questions on SQL, DBMS, operating systems, networks, OOP and Git. |

Open `/dashboard` to filter the library by track, topic, title or missed questions. DSA completion is self-reported. Quiz answers are graded in the browser. Practice progress is stored on the current browser and device.

Open `/mock` for three aptitude questions and three CS questions in eight minutes. The timer uses an absolute deadline and survives refresh in the same tab. Mock scores are separate from practice progress.

## Run locally

Use Node.js 22 and npm. Python 3 is used for content tests.

```sh
npm ci
npm run dev
```

Visit `http://localhost:3000`. To verify a change, run:

```sh
python -m unittest discover -s tests
npm run typecheck
npm run build
```

## Contribute during SWoC

Start with the [contribution guide](CONTRIBUTING.md) or browse [open issues](https://github.com/ali0786mehdi/OpenFlow/issues). Question banks are under [content](content/). The tests execute the reference solutions against the published examples.

## Next milestones

1. Expand DSA coverage with linked lists, recursion, backtracking and greedy algorithms.
2. Add table-based data interpretation and longer verbal reasoning sets.
3. Add SQL query-writing exercises with fixtures and expected rows.
4. Add coding assessments with language-specific test cases and a review of failed cases.

Each milestone needs runnable examples, reviewed answers and tests before it is listed as available. See the [MIT license](LICENSE), [code of conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md).

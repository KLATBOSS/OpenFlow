# OpenFlow

OpenFlow helps students prepare for campus placement tests and technical interviews. Practice data structures and algorithms (DSA), aptitude, and CS fundamentals with **32 exercises** and an **eight-minute mock**. You can get started without an account or API key.

[Run locally](#run-locally) · [Find a good first issue](https://github.com/ali0786mehdi/OpenFlow/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) · [Contribution guide](CONTRIBUTING.md)

## Practice library

| Track | Exercises | What you do |
| --- | ---: | --- |
| [DSA](content/dsa.json) | 10 | Implement a solution in your editor, check the examples, then compare your approach and complexity with the Python reference. Topics include binary search, graphs, heaps, and dynamic programming. |
| [Aptitude](content/aptitude.json) | 13 | Solve quantitative, logical, and verbal questions. Check the worked answers for topics such as work rates, probability, and ordering. |
| [CS fundamentals](content/cs.json) | 9 | Answer interview questions on SQL, databases, operating systems, networks, OOP, and Git. Each answer includes an explanation. |

In `/dashboard`, search by title or topic and use **Missed questions** to revisit incorrect quiz answers. DSA exercises are marked self-solved. Practice progress stays in the current browser.

For a timed attempt, open `/mock`. Each mock draws three aptitude questions and three CS questions. Refreshing the same tab preserves your answers and deadline. When you finish or time expires, review your score and the explanation for each answer.

## Run locally

Install Node.js 22 with npm, then run:

```sh
git clone https://github.com/ali0786mehdi/OpenFlow.git
cd OpenFlow
npm ci
npm run dev
```

Open the [local practice library](http://localhost:3000/dashboard). For a first coding drill, try [Find a pair within the exact budget](http://localhost:3000/practice/pair-budget).

## Contribute during Social Winter of Code

Pick an open issue and comment with your approach. The contribution guide covers forking, adding an exercise, and opening a pull request. [Good first issues](https://github.com/ali0786mehdi/OpenFlow/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) · [Contribution guide](CONTRIBUTING.md)

| If you enjoy… | Start here |
| --- | --- |
| Writing questions and explanations | Add an original exercise to a [question bank](content/). Include a boundary case for DSA or four distinct options and a worked answer for a quiz. |
| Frontend development | Improve the [practice library](app/dashboard/library.tsx) or the [timed mock](app/mock/page.tsx). The app uses Next.js, React, and TypeScript. |
| Testing | Extend the [Python content checks](tests/test_content.py), which validate question entries and run DSA reference solutions against their published examples. |

### Check a contribution

With Python 3 installed, run these commands from the repository root. GitHub Actions runs the same checks on pull requests.

```sh
python -m unittest discover -s tests
npm run typecheck
npm run build
```

## Roadmap

The next curriculum additions are [linked-list drills](https://github.com/ali0786mehdi/OpenFlow/issues/4), [data interpretation](https://github.com/ali0786mehdi/OpenFlow/issues/5), and [SQL query-writing exercises](https://github.com/ali0786mehdi/OpenFlow/issues/6). Later milestones include recursion, backtracking, greedy algorithms, longer verbal reasoning sets, and coding assessments with language-specific test cases.

[MIT license](LICENSE) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)

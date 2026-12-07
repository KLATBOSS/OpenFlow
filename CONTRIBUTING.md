# Contributing to OpenFlow

Choose an [open issue](https://github.com/ali0786mehdi/OpenFlow/issues). Comment with your approach and check the assignee before starting overlapping work. For a new exercise, open a practice-content issue with its track, topic and learning objective.

## Set up your fork

Fork OpenFlow on GitHub. Replace YOUR-USERNAME with your GitHub login.

```sh
git clone https://github.com/YOUR-USERNAME/OpenFlow.git
cd OpenFlow
git remote add upstream https://github.com/ali0786mehdi/OpenFlow.git
git switch -c feature/your-topic
npm ci
npm run dev
```

Use Node.js 22 and Python 3. Visit `http://localhost:3000/dashboard`.

## Start another contribution

Finish or save any work in progress first. Run `git status --short` and
continue only if it prints nothing. Keep using the `upstream` remote from
your fork setup:

```sh
git switch main &&
git fetch upstream &&
git merge --ff-only upstream/main
```

If this fails, stop and inspect your local `main`; do not reset it or use
your previous topic branch as the base. If it succeeds, run
`git log --oneline upstream/main..main`. If the log shows local commits,
stop and move that work to a separate branch before continuing. Otherwise
create a fresh topic branch:

```sh
git switch -c feature/next-topic
```

You are now on `feature/next-topic`, based on the current upstream
`main`. Your previous topic branch is unchanged.

## Add an exercise

Add one entry to the relevant bank. Follow a neighboring entry as a complete example. Use an original prompt, an unambiguous answer and a stable lowercase hyphenated ID. Other contributors and saved progress refer to that ID.

| Bank | Required content |
| --- | --- |
| `content/dsa.json` | Track, topic, difficulty (`level`), title, constraints in the prompt, hint, explanation, complexity and Python `solve` implementation. Add example pairs of `[argument_list, expected_return]`, including a boundary case. |
| `content/aptitude.json` | Aptitude track, topic, title, prompt, four distinct options, zero-based correct answer index, and a worked explanation. Show units and intermediate calculations when relevant. |
| `content/cs.json` | CS fundamentals track, topic, title, prompt, four distinct options, zero-based correct answer index and a technical explanation. State any language or database assumptions. |

Use content you have permission to publish under the repository license. Keep distractors plausible and check the answer independently. The quiz grader and mock use the same bank.

## Verify and submit

```sh
python -m unittest discover -s tests
npm run typecheck
npm run build
```

Open the exercise, try the incorrect and correct answers where applicable, and reload the page to check progress. For interface changes, also check keyboard navigation and a narrow screen. Push your branch to your fork and open a pull request against `ali0786mehdi/OpenFlow:main`. Link the issue, explain the change and list the checks you ran.

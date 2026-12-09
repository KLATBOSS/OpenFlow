# Running a drill in JavaScript

The DSA drills ship a Python reference solution, and nothing stops you from
writing the answer in JavaScript instead. This runner checks a local JS solution
against the same published examples the page shows — it reads them from
`content/dsa.json`, so there is no second copy of the expected values to drift.

## Write a solution

Export a function named `solve`. A default export of a function also works.

```js
// my-solution.mjs
export function solve(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if (pairs[ch]) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}
```

The arguments and the return value are exactly what the exercise's **Test cases**
table lists, in JSON form. `solve` must be synchronous: a function that returns a
promise is reported as an error rather than awaited, because a solution that never
resolves would otherwise hang until the timeout on every example.

## Run it

```bash
node scripts/js-drill-runner.mjs review-brackets ./my-solution.mjs
```

```bash
node scripts/js-drill-runner.mjs pair-budget ./my-solution.mjs --timeout=5000
```

```bash
node scripts/js-drill-runner.mjs team-combinations-backtracking ./my-solution.mjs
```

Arguments:

| Argument | Meaning |
|---|---|
| `<exercise-id>` | An id from `content/dsa.json`. An unknown id lists the known ones |
| `<solution.mjs>` | Path to your module |
| `--timeout=2000` | Per-example limit in ms, 50–60000. Defaults to 2000 |

## Output

```
review-brackets · 4 examples · limit 2000 ms

✓    1  ["([]){}"] -> true
✓    2  ["([)]"] -> false
✓    3  [""] -> true
✗    4  ["("] -> expected false, got true

3 of 4 examples passed.
```

One line per published example, so a failure names the exact input. Values are
compared strictly: `0` and `false` are different answers, `1` and `"1"` are
different answers, and array order matters.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Every example matched |
| `1` | At least one example returned the wrong value |
| `2` | The invocation is wrong: unknown exercise, unreadable file, bad flag |
| `3` | No callable `solve` export |
| `4` | The solution threw, rejected, returned a promise, or failed to import |
| `5` | An example exceeded the time limit |

Codes are ordered by how fundamental the problem is. A missing export explains
every failed example beneath it, so it wins over a timeout, which in turn wins
over a wrong value. That makes the exit code useful in a shell chain:

```bash
node scripts/js-drill-runner.mjs pair-budget ./my-solution.mjs && echo "clear to mark solved"
```

## How it stays safe

Each example runs in **its own Node process** with a hard timeout and
`SIGKILL` on expiry. A solution that loops forever, crashes, or calls
`process.exit` cannot take the runner with it, and one bad example does not stop
the rest from being reported.

Results come back through a temporary file, not through stdout, so a solution
that prints debug output is still judged correctly:

```js
// this is fine — the noise never reaches the report
console.log("debug:", text);
process.stdout.write("garbage\n");
```

## Tests

```bash
node --test tests/js-drill-runner.test.mjs
```

Covers a correct solution for each of two exercises with different output shapes
(a boolean and an array), a default export, wrong values including a wrong type,
a missing export, a thrown exception, an async solution, an infinite loop under a
shortened timeout, noisy output, an unknown exercise id, a missing file, and bad
flags.

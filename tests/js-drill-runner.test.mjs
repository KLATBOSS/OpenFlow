// Tests for the local JavaScript drill runner (issue #29).
//
// Run with: node --test tests/js-drill-runner.test.mjs
//
// Every case drives the real entry point in a child process, because the runner's
// contract is its exit code and its handling of a separate process. A solution
// file is written to a temporary directory for each case, so nothing here depends
// on a file being checked in.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sameValue } from '../scripts/js-drill-runner.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUNNER = path.join(ROOT, 'scripts', 'js-drill-runner.mjs');

// Two exercises with different output shapes: a boolean and an array.
const BOOLEAN_DRILL = 'review-brackets';
const ARRAY_DRILL = 'pair-budget';

const SOLUTIONS = {
    bracketsGood: `export function solve(text) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of text) {
    if (pairs[ch]) { if (stack.pop() !== pairs[ch]) return false; }
    else stack.push(ch);
  }
  return stack.length === 0;
}`,
    bracketsAlwaysTrue: `export function solve() { return true; }`,
    pairGood: `export function solve(prices, budget) {
  const seen = new Map();
  for (let i = 0; i < prices.length; i++) {
    if (seen.has(budget - prices[i])) return [seen.get(budget - prices[i]), i];
    seen.set(prices[i], i);
  }
  return [];
}`,
    pairWrongShape: `export function solve() { return "1,2"; }`,
    noExport: `export const answer = 42;`,
    throws: `export function solve() { throw new TypeError('boom'); }`,
    loops: `export function solve() { while (true) {} }`,
    asyncSolve: `export async function solve() { return true; }`,
    noisy: `console.log('debug noise');
process.stdout.write('raw noise\\n');
export function solve(prices, budget) {
  const seen = new Map();
  for (let i = 0; i < prices.length; i++) {
    if (seen.has(budget - prices[i])) return [seen.get(budget - prices[i]), i];
    seen.set(prices[i], i);
  }
  return [];
}`,
    defaultExport: `export default function (prices, budget) {
  const seen = new Map();
  for (let i = 0; i < prices.length; i++) {
    if (seen.has(budget - prices[i])) return [seen.get(budget - prices[i]), i];
    seen.set(prices[i], i);
  }
  return [];
}`,
};

async function withSolution(source, run) {
    const dir = await mkdtemp(path.join(tmpdir(), 'openflow-runner-test-'));
    const file = path.join(dir, 'solution.mjs');
    await writeFile(file, source, 'utf8');
    try {
        return await run(file);
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
}

function run(exerciseId, solutionPath, extra = []) {
    const result = spawnSync(process.execPath, [RUNNER, exerciseId, solutionPath, ...extra], {
        cwd: ROOT,
        encoding: 'utf8',
        timeout: 30_000,
    });
    return { code: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '' };
}

test('sameValue is strict about type and shape', () => {
    assert.equal(sameValue(1, 1), true);
    assert.equal(sameValue(0, false), false, 'number and boolean never match');
    assert.equal(sameValue(1, '1'), false, 'number and string never match');
    assert.equal(sameValue(true, true), true);
    assert.equal(sameValue([1, 2], [1, 2]), true);
    assert.equal(sameValue([1, 2], [2, 1]), false, 'array order matters');
    assert.equal(sameValue([1, 2], [1, 2, 3]), false);
    assert.equal(sameValue([], []), true);
    assert.equal(sameValue([[1], [2]], [[1], [2]]), true, 'nested arrays compare deeply');
    assert.equal(sameValue(null, null), true);
    assert.equal(sameValue(undefined, null), false);
    assert.equal(sameValue({ a: 1 }, { a: 1 }), true);
    assert.equal(sameValue({ a: 1 }, { a: 2 }), false);
});

test('a correct boolean drill exits 0 and reports every example', async () => {
    await withSolution(SOLUTIONS.bracketsGood, (file) => {
        const { code, stdout } = run(BOOLEAN_DRILL, file);
        assert.equal(code, 0);
        assert.match(stdout, /4 of 4 examples passed/);
        // One line per example, each marked with a tick.
        assert.equal((stdout.match(/\u2713/g) ?? []).length, 4);
    });
});

test('a correct array drill exits 0', async () => {
    await withSolution(SOLUTIONS.pairGood, (file) => {
        const { code, stdout } = run(ARRAY_DRILL, file);
        assert.equal(code, 0);
        assert.match(stdout, /3 of 3 examples passed/);
    });
});

test('a default export is accepted', async () => {
    await withSolution(SOLUTIONS.defaultExport, (file) => {
        assert.equal(run(ARRAY_DRILL, file).code, 0);
    });
});

test('wrong output exits 1 and names the example', async () => {
    await withSolution(SOLUTIONS.bracketsAlwaysTrue, (file) => {
        const { code, stdout } = run(BOOLEAN_DRILL, file);
        assert.equal(code, 1);
        assert.match(stdout, /expected false, got true/);
        assert.match(stdout, /2 of 4 examples passed/);
    });
});

test('a wrong value of a different type still exits 1', async () => {
    await withSolution(SOLUTIONS.pairWrongShape, (file) => {
        const { code, stdout } = run(ARRAY_DRILL, file);
        assert.equal(code, 1);
        assert.match(stdout, /expected/);
    });
});

test('a missing solve export exits 3', async () => {
    await withSolution(SOLUTIONS.noExport, (file) => {
        const { code, stdout } = run(BOOLEAN_DRILL, file);
        assert.equal(code, 3);
        assert.match(stdout, /solve/);
    });
});

test('a throwing solution exits 4', async () => {
    await withSolution(SOLUTIONS.throws, (file) => {
        const { code, stdout } = run(BOOLEAN_DRILL, file);
        assert.equal(code, 4);
        assert.match(stdout, /TypeError: boom/);
    });
});

test('a solution exceeding the limit exits 5', async () => {
    await withSolution(SOLUTIONS.loops, (file) => {
        const { code, stdout } = run(ARRAY_DRILL, file, ['--timeout=120']);
        assert.equal(code, 5);
        assert.match(stdout, /exceeded 120 ms/);
    });
});

test('an async solve is rejected rather than left pending', async () => {
    await withSolution(SOLUTIONS.asyncSolve, (file) => {
        const { code, stdout } = run(BOOLEAN_DRILL, file);
        assert.equal(code, 4);
        assert.match(stdout, /promise/);
    });
});

test('output printed by the solution cannot corrupt the report', async () => {
    await withSolution(SOLUTIONS.noisy, (file) => {
        const { code, stdout } = run(ARRAY_DRILL, file);
        assert.equal(code, 0);
        assert.ok(!stdout.includes('debug noise'), 'solution stdout must not reach the report');
        assert.ok(!stdout.includes('raw noise'));
        assert.match(stdout, /3 of 3 examples passed/);
    });
});

test('an unknown exercise exits 2 and lists the known ids', async () => {
    await withSolution(SOLUTIONS.pairGood, (file) => {
        const { code, stderr } = run('no-such-drill', file);
        assert.equal(code, 2);
        assert.match(stderr, /Unknown exercise/);
        assert.match(stderr, /pair-budget/);
    });
});

test('a missing solution file exits 2', () => {
    const { code, stderr } = run(BOOLEAN_DRILL, path.join(tmpdir(), 'definitely-not-here.mjs'));
    assert.equal(code, 2);
    assert.match(stderr, /Cannot read solution file/);
});

test('a bad flag exits 2', async () => {
    await withSolution(SOLUTIONS.pairGood, (file) => {
        assert.equal(run(ARRAY_DRILL, file, ['--timeout=abc']).code, 2);
        assert.equal(run(ARRAY_DRILL, file, ['--nope']).code, 2);
    });
});

test('the runner reports the example count from the published JSON', async () => {
    await withSolution(SOLUTIONS.bracketsGood, (file) => {
        const { stdout } = run(BOOLEAN_DRILL, file);
        // The count in the header must match the number of reported lines, which is
        // what "published examples are the single source" means in practice.
        assert.match(stdout, /review-brackets · 4 examples/);
    });
});

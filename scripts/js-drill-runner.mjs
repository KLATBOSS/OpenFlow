#!/usr/bin/env node
// Local JavaScript assessment runner for the DSA drills (issue #29).
//
// Usage:
//   node scripts/js-drill-runner.mjs <exercise-id> <path-to-solution.mjs> [--timeout=2000]
//
// The solution must export `solve` (or default-export a function). Each published
// example from content/dsa.json runs in its own Node process with a timeout, so a
// solution that throws, prints, or loops forever cannot take the runner with it.
//
// Exit codes:
//   0  every example produced the expected value
//   1  at least one example produced the wrong value
//   2  the invocation itself is wrong (unknown exercise, missing file, bad flag)
//   3  the solution does not export a callable `solve`
//   4  the solution threw, rejected, or could not be imported
//   5  an example exceeded the time limit
//
// The published examples JSON is the only source of expected values. This runner
// never hard-codes an expectation of its own.

import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HARNESS = path.join(ROOT, 'scripts', 'js-drill-harness.mjs');
const CONTENT = path.join(ROOT, 'content', 'dsa.json');

const DEFAULT_TIMEOUT_MS = 2000;

/** Strict comparison: 0 and false are different answers, and so are 1 and "1". */
export function sameValue(actual, expected) {
    if (typeof actual !== typeof expected) return false;
    if (Array.isArray(actual) !== Array.isArray(expected)) return false;
    if (Array.isArray(actual)) {
        if (actual.length !== expected.length) return false;
        return actual.every((item, index) => sameValue(item, expected[index]));
    }
    if (actual && typeof actual === 'object') {
        const actualKeys = Object.keys(actual).sort();
        const expectedKeys = Object.keys(expected).sort();
        if (actualKeys.length !== expectedKeys.length) return false;
        return actualKeys.every(
            (key, index) => key === expectedKeys[index] && sameValue(actual[key], expected[key]),
        );
    }
    return Object.is(actual, expected);
}

function usage(message) {
    const text = [
        message,
        '',
        'Usage: node scripts/js-drill-runner.mjs <exercise-id> <path-to-solution.mjs> [--timeout=2000]',
        '',
        'Example:',
        '  node scripts/js-drill-runner.mjs first-unique-character ./my-solution.mjs',
    ].join('\n');
    console.error(text);
    process.exit(2);
}

function parseArgs(argv) {
    const positional = [];
    let timeoutMs = DEFAULT_TIMEOUT_MS;
    for (const arg of argv) {
        if (arg.startsWith('--timeout=')) {
            const value = Number(arg.slice('--timeout='.length));
            if (!Number.isInteger(value) || value < 50 || value > 60_000) {
                usage(`--timeout must be a whole number of milliseconds from 50 to 60000, got "${arg}".`);
            }
            timeoutMs = value;
        } else if (arg.startsWith('--')) {
            usage(`Unknown option "${arg}".`);
        } else {
            positional.push(arg);
        }
    }
    if (positional.length !== 2) usage('Expected exactly two arguments: an exercise id and a solution path.');
    return { exerciseId: positional[0], solutionPath: path.resolve(positional[1]), timeoutMs };
}

/** Run one example in its own process. Never rejects; every outcome is a value. */
function runExample({ solutionPath, args, index, timeoutMs, workDir }) {
    const resultPath = path.join(workDir, `result-${index}.json`);
    return new Promise((resolve) => {
        const child = spawn(
            process.execPath,
            [HARNESS, solutionPath, JSON.stringify(args), resultPath],
            // The learner's own output is discarded: it is not part of the verdict.
            { stdio: 'ignore', timeout: timeoutMs, killSignal: 'SIGKILL' },
        );

        let timedOut = false;
        const timer = setTimeout(() => {
            timedOut = true;
        }, timeoutMs);

        child.on('error', (error) => {
            clearTimeout(timer);
            resolve({ status: 'error', message: `could not start node: ${error.message}` });
        });

        child.on('close', async (code, signal) => {
            clearTimeout(timer);
            if (timedOut || signal === 'SIGKILL') {
                resolve({ status: 'timeout', message: `exceeded ${timeoutMs} ms` });
                return;
            }
            try {
                const raw = await readFile(resultPath, 'utf8');
                resolve(JSON.parse(raw));
            } catch {
                // No result file means the harness died before it could report.
                resolve({ status: 'error', message: `harness exited with code ${code} without a result` });
            }
        });
    });
}

function formatValue(value) {
    const text = JSON.stringify(value);
    return text.length > 120 ? `${text.slice(0, 117)}...` : text;
}

async function main() {
    const { exerciseId, solutionPath, timeoutMs } = parseArgs(process.argv.slice(2));

    const exercises = JSON.parse(await readFile(CONTENT, 'utf8'));
    const exercise = exercises.find((item) => item.id === exerciseId);
    if (!exercise) {
        const known = exercises.map((item) => item.id).join(', ');
        usage(`Unknown exercise "${exerciseId}". Known ids: ${known}`);
    }

    try {
        await access(solutionPath, constants.R_OK);
    } catch {
        usage(`Cannot read solution file: ${solutionPath}`);
    }

    const workDir = await mkdtemp(path.join(tmpdir(), 'openflow-drill-'));
    const outcomes = [];
    try {
        for (const [index, [args, expected]] of exercise.examples.entries()) {
            const outcome = await runExample({ solutionPath, args, index, timeoutMs, workDir });
            outcomes.push({ index, args, expected, outcome });
        }
    } finally {
        await rm(workDir, { recursive: true, force: true });
    }

    console.log(`${exercise.id} · ${exercise.examples.length} examples · limit ${timeoutMs} ms`);
    console.log('');

    let passed = 0;
    for (const { index, args, expected, outcome } of outcomes) {
        const label = `  ${String(index + 1).padStart(2)}  ${formatValue(args)}`;
        if (outcome.status === 'ok' && sameValue(outcome.value, expected)) {
            passed += 1;
            console.log(`\u2713 ${label} -> ${formatValue(outcome.value)}`);
            continue;
        }
        if (outcome.status === 'ok') {
            console.log(`\u2717 ${label} -> expected ${formatValue(expected)}, got ${formatValue(outcome.value)}`);
        } else if (outcome.status === 'missing-export') {
            console.log(`\u2717 ${label} -> ${outcome.message}`);
        } else if (outcome.status === 'timeout') {
            console.log(`\u2717 ${label} -> ${outcome.message}`);
        } else {
            console.log(`\u2717 ${label} -> ${outcome.message}`);
        }
    }

    console.log('');
    console.log(`${passed} of ${exercise.examples.length} examples passed.`);

    // Report the most fundamental problem first: a missing export explains every
    // failure below it, and a timeout is more urgent than a wrong value.
    const statuses = outcomes.map((item) => item.outcome.status);
    if (passed === outcomes.length) return 0;
    if (statuses.includes('missing-export')) return 3;
    if (statuses.includes('error')) return 4;
    if (statuses.includes('timeout')) return 5;
    return 1;
}

// Only run when invoked directly, so the module can be imported by its tests.
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
    main().then(
        (code) => process.exit(code),
        (error) => {
            console.error(`Runner failed: ${error.message}`);
            process.exit(2);
        },
    );
}

export { main };

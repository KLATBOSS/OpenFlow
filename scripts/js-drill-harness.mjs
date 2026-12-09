// Subprocess harness for one drill example (issue #29).
//
// argv:
//   <solutionPath>  the learner's module
//   <argsJson>      JSON array of arguments for one example
//   <resultPath>    file to write the outcome to
//
// The result goes to a file rather than stdout on purpose: a learner's solution
// is free to print whatever it likes, and anything it writes must not be mistaken
// for the harness verdict. The parent process reads the file and treats a missing
// or unreadable one as a crash.

import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const [, , solutionPath, argsJson, resultPath] = process.argv;

function report(payload, exitCode) {
    try {
        writeFileSync(resultPath, JSON.stringify(payload), 'utf8');
    } catch {
        // The parent treats a missing file as a crash, which is the right verdict.
    }
    process.exit(exitCode);
}

let args;
try {
    args = JSON.parse(argsJson);
    if (!Array.isArray(args)) throw new Error('arguments must be an array');
} catch (error) {
    report({ status: 'error', message: `invalid arguments: ${error.message}` }, 4);
}

let module;
try {
    module = await import(pathToFileURL(solutionPath).href);
} catch (error) {
    report({ status: 'error', message: `import failed: ${error.message}` }, 4);
}

// Accept `export function solve` or `export default function solve`. Nothing else,
// so a typo in the export name is reported instead of silently passing.
const solve = typeof module.solve === 'function'
    ? module.solve
    : typeof module.default === 'function'
        ? module.default
        : null;

if (!solve) {
    report({ status: 'missing-export', message: 'expected a `solve` function export' }, 3);
}

let value;
try {
    value = solve(...args);
    // A promise cannot be compared synchronously, and awaiting it here would let a
    // never-resolving solution hang past the parent's timeout.
    if (value && typeof value.then === 'function') {
        report({ status: 'error', message: 'solve() returned a promise; drills are synchronous' }, 4);
    }
} catch (error) {
    report({ status: 'error', message: `${error.name}: ${error.message}` }, 4);
}

report({ status: 'ok', value }, 0);

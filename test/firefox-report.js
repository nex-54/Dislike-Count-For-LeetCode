// Judges the addons-linter report for firefox.sh (npm run lint:firefox).
// The linter exits non-zero only for errors, yet it reports most Firefox
// incompatibilities as warnings or notices: an API or permission Firefox lacks,
// a manifest key newer than strict_min_version. So everything in the report
// fails this check unless it is listed in EXPECTED_WARNINGS.
import { readFileSync } from 'fs';

// Firefox ignores background.service_worker. Check its fallback separately
// because addons-linter accepts an empty background.scripts array.
const EXPECTED_WARNINGS = new Set(['BACKGROUND_SERVICE_WORKER_IGNORED']);

function readMessages(file) {
    const text = readFileSync(file, 'utf8');
    try {
        const { errors, warnings, notices } = JSON.parse(text);
        return [...errors, ...warnings, ...notices];
    } catch {
        // The linter crashed and said why on stderr; never pass on that.
        console.error(`FAIL - addons-linter produced no usable report: ${JSON.stringify(text.slice(0, 500))}`);
        process.exit(1);
    }
}

function main() {
    const messages = readMessages(process.argv[2]);
    const { background } = JSON.parse(readFileSync(process.argv[3], 'utf8'));
    const scripts = background?.scripts;
    let failed = false;
    if (!Array.isArray(scripts) || !scripts.includes('background.js')) {
        console.error('FAIL - manifest.json: background.scripts must include background.js for Firefox');
        failed = true;
    }
    for (const { _type: type, code, file, line, message, description } of messages) {
        if (type === 'warning' && EXPECTED_WARNINGS.has(code)) {
            console.log(`ok - expected ${type} ${code}`);
            continue;
        }
        failed = true;
        const where = [file, line].filter(Boolean).join(':');
        console.error(`FAIL - ${type} ${code}${where ? ` at ${where}` : ''}: ${message}\n    ${description}`);
    }
    if (failed) {
        process.exit(1);
    }
    console.log('firefox lint passed');
}

main();

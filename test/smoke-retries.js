// Exercise the release gate offline with scripted outcomes for each page.
import assert from 'node:assert/strict';
import { CloudflareBlockError, MAX_ATTEMPTS, retrySmokeTargets } from './helpers.js';

const blocked = new CloudflareBlockError('challenge');
const missing = new Error('no count appeared');
const allBlocked = Array(MAX_ATTEMPTS).fill(blocked);

function run(outcomes) {
    const targets = Object.keys(outcomes).map((name) => ({ name, url: `https://example.com/${name}` }));
    const calls = Object.fromEntries(targets.map(({ name }) => [name, 0]));
    const result = retrySmokeTargets(targets, ({ name }) => {
        const error = outcomes[name][calls[name]++];
        if (error) {
            throw error;
        }
    }, { wait: async () => {}, logger: { log() {}, error() {} } });

    // Assertions inside the callback would be caught as page failures.
    return result.finally(() => {
        for (const { name } of targets) {
            const expected = outcomes[name].length;
            assert.equal(calls[name], expected,
                calls[name] > expected ? `unexpected retry for ${name}` : `missing attempt for ${name}`);
        }
    });
}

for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const mixed = [...allBlocked];
    mixed[i] = missing;
    await assert.rejects(run({ problem: mixed, editorial: allBlocked }), /smoke test failed: problem$/);
}
console.log('ok - a genuine failure on any attempt blocks release if the page never passes');

assert.deepEqual(await run({ problem: [missing, null], editorial: allBlocked }), ['editorial']);
console.log('ok - a recovered page clears its failure and an always-blocked page is skipped');

assert.deepEqual(await run({ problem: [null], editorial: [blocked, null] }), []);
console.log('ok - successful pages stop retrying');

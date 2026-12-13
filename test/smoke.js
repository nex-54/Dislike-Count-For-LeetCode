import { checkCountText, retrySmokeTargets, waitForAttachedCount, withExtensionContext } from './helpers.js';

const TARGETS = [
    { name: 'problem page', url: 'https://leetcode.com/problems/two-sum/' },
    { name: 'editorial page', url: 'https://leetcode.com/problems/two-sum/editorial/' },
    { name: 'solution post', url: 'https://leetcode.com/problems/two-sum/solutions/3619262/3-methods-c-java-python-beginner-friendl-x595/' },
    { name: 'discuss post', url: 'https://leetcode.com/discuss/post/2347639/a-comprehensive-guide-and-template-for-m-irii/' }
];

async function checkTarget(context, { name, url }) {
    const page = await context.newPage();
    try {
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        const count = await waitForAttachedCount(page, '[data-lcd-count]');
        const text = (await count.textContent() || '').trim();
        checkCountText(text, 'injected count');
        console.log(`ok - ${name}: dislike count "${text}"`);
    } finally {
        await page.close();
    }
}

async function main() {
    const skipped = await withExtensionContext('lcd-smoke-', (context) =>
        retrySmokeTargets(TARGETS, (target) => checkTarget(context, target)));
    if (skipped.length > 0) {
        console.log(`::warning::smoke test skipped: Cloudflare blocked every attempt (${skipped.join(', ')})`);
        return;
    }
    console.log('smoke test passed');
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});

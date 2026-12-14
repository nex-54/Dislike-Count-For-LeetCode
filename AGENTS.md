# Repository Guidelines

This is the canonical guide for Claude, Codex, and other AI agents working in this repository.

At the start of every session, read [README.md](README.md) in full before starting task work.

@README.md

Human-facing documentation lives in `README.md`.

## Project Structure

This Manifest V3 extension restores LeetCode dislike counts on problem, editorial, solution, and discuss pages using plain JavaScript, without a bundler.

- `manifest.json` registers `content.js` (isolated-world counts) and `inject.js` (MAIN-world comment tagging).
- `active.js` reports leetcode.com tabs to `background.js`, which swaps the default gray toolbar icon (`icons/*-gray.png`) for the colored one on that tab.
- `popup.html` loads `popup.js` for the opt-in comment toggle.
- `test/` contains offline checks for packaged files (`files.js`) and smoke test retries (`smoke-retries.js`), Firefox package lint (`firefox.sh`, `firefox-report.js`), and Playwright browser suites.
- `.github/workflows/` contains CI and release workflows.
- `icons/`, `promo/`, and `screenshots/` contain assets.
- `notes-local/` holds git-ignored working notes, such as dated review write-ups named `YYYY-MM-DD_<topic>-<agent>.md`; it is never committed or shipped.

## Development Commands

```sh
npm ci                                    # root dependencies for lint, lint:firefox, and test:files
npm run lint                              # ESLint
npm run lint:firefox                      # Firefox manifest/source lint on packaged files
npm --prefix test run test:files          # offline file-list check
npm --prefix test ci                      # install dependencies in test/node_modules
npm --prefix test run test:smoke-retries  # offline smoke test retry checks
./test.sh                                 # run both linters and the full suite, installing missing dependencies and Chromium
./build.sh                                # Chrome and Firefox (dislike-count-for-leetcode-<version>.zip)
./build.sh --edge                         # Edge Add-ons (dislike-count-for-leetcode-<version>-edge.zip)
```

Both offline checks run without a browser or network access. `test:files` needs only the root dependencies. `test:smoke-retries` needs `test/node_modules` because `test/helpers.js` imports Playwright.

For a single browser suite, run `npm ci` and `npx playwright install chromium` inside `test/`, then `npm run test:<suite>`: `icon`, `smoke`, `integration`, or `comments`.

## Coding Style

In extension scripts, guard property access with optional chaining (`currentPage?.key`, not `currentPage && currentPage.key`), keeping `&&` only where `?.` would change behavior, such as a loop that must stop at `null`.

## Testing Guidelines

Add `test/<feature>.js` using `test/helpers.js`; wire both `test:<feature>` and `test` in `test/package.json`. Run lint and focused checks while iterating; run `./test.sh` before pushing or opening a PR.

## Commits, Pull Requests & Releases

Omit `Co-Authored-By` trailers.

Commit on `main` and push directly to `origin/main`; create a branch or PR only when asked.

Change the `manifest.json` version only for releases.

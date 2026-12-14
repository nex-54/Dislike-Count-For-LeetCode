# Dislike Count For LeetCode

A browser extension for Chrome, Firefox, and Edge that restores the hidden dislike count on LeetCode.

*This extension is not affiliated with, endorsed by, or connected to LeetCode.*

![Dislike count shown on a LeetCode problem page](screenshots/screenshot.png)

## How it works

The extension fetches dislike counts from LeetCode's own public GraphQL API, using the problem slug or post ID from the URL, and injects the count into the dislike button.
Supported pages: problem, editorial, solution, discuss post

Comments (and their replies) on those pages can get dislike counts too: a small script in the page's
world reads each comment's identity from the rendered page and tags its vote row, then the
extension refetches the same comment query from the GraphQL API — which still returns both the
upvote count and the net score — and shows the difference next to the downvote arrow.

Because this feature relies on LeetCode page internals, it is **off by default**: enable
"Show dislike counts on comments" in the extension's toolbar popup. While the comment feature
is disabled, the page-world script stays completely dormant — it only ever acts when the
extension asks it to, which never happens with the feature off. Toggling takes effect
immediately, even on already-open LeetCode pages.

## Install

### Chrome Web Store

https://chromewebstore.google.com/detail/dislike-count-for-leetcod/gjbiemmdpdncpbjmgemebpddnikiiomn

### Firefox Add-ons

https://addons.mozilla.org/en-US/firefox/addon/dislike-count-for-leetcode/

### Edge Add-ons

https://microsoftedge.microsoft.com/addons/detail/dislike-count-for-leetcod/fofjkcfafaiimgdfpfjbkeifenlmaefn

### From source

Useful for trying unreleased changes. There is no build step — the repository root **is** the
unpacked extension. Extensions installed this way don't auto-update.

First, clone the repository (or download and extract the ZIP via **Code → Download ZIP** on GitHub):

```sh
git clone https://github.com/nex-54/Dislike-Count-For-LeetCode.git
```

**Chrome / Edge**

1. Open `chrome://extensions` (`edge://extensions` in Edge).
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** and select the repository folder (the one containing `manifest.json`).

**Firefox**

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select the repository's `manifest.json`.

Firefox removes temporary add-ons on restart, so you'll need to reload it each session.

## Development

After editing scripts, reload the extension on `chrome://extensions` (click the reload icon), then refresh the LeetCode page to see the change.

### Releasing

The `version` field in `manifest.json` is the single source of truth. Bumping it drives
everything else.

1. Update the `version` field in `manifest.json` and push the change to `main`.
2. The `release` workflow runs lint, file-list and Firefox package checks, offline tests
   for toolbar icons and smoke test retries, and the live smoke test. A page passes as
   soon as any attempt succeeds. If Cloudflare blocks every attempt for a page, the smoke
   test logs a warning and skips it. Any other unresolved failure blocks the release.
   Once the checks succeed, the workflow reads the new version, builds both packages,
   and creates the `v<version>` tag and a GitHub release with both ZIPs attached.
3. Download the ZIPs from the release and upload each one to the matching stores.

   | Store | Package |
   | --- | --- |
   | Chrome Web Store and Firefox Add-ons (AMO) | `dislike-count-for-leetcode-<version>.zip` |
   | Edge Add-ons | `dislike-count-for-leetcode-<version>-edge.zip` |

The workflow only runs when the version in `manifest.json` changes and skips versions that already have a
tag.

### Local builds

```sh
./build.sh         # Chrome and Firefox
./build.sh --edge  # Edge Add-ons (requires Node.js)
```

Each command writes its ZIP to the repository root. Edge Add-ons rejects
`background.scripts` in Manifest V3, while Firefox needs it. The Edge build keeps
`background.service_worker` and removes `background.scripts` and the Firefox-specific
settings from the packaged manifest. The source manifest stays unchanged.

The tests use `./build.sh --stdout` to read the Chrome/Firefox ZIP without replacing a local build.

### Tests

Playwright tests load the extension against live leetcode.com pages: a smoke test that each page type
(problem, editorial, solution, discuss post) shows a dislike count on its own, an integration test that navigates
between them by clicking the Editorial/Solutions tabs and a solution post, verifying the count updates
correctly across in-app (SPA) navigation without a page reload, and a comments test that
enables the opt-in comment counts through the popup and checks that editorial and discuss post
comments show them. An offline icon test checks toolbar state across navigation, reloads,
tab switches, and back/forward cache restores.

The file-list and Firefox checks use `zip` and `unzip` to build and inspect the package.
CI (and the release gate) runs ESLint, file-list checks, Firefox package lint, offline tests
for toolbar icons and smoke test retries, and the live smoke test. The integration and
comments suites run only locally via `./test.sh`, which runs both linters before the full suite.

```sh
./test.sh
```

To run Firefox package lint alone after `npm ci`:

```sh
npm run lint:firefox
```

This runs Mozilla's `addons-linter` on the built ZIP without launching Firefox. The check
verifies that the packaged manifest lists `background.js` in `background.scripts` because
Firefox ignores `background.service_worker`. Only the warning about that ignored key is
allowed. All other errors, warnings and notices fail the check.

## Screenshots

### Description

![Dislike count on a problem's Description tab](screenshots/screenshot-1-description.png)

### Editorial

![Dislike count on a problem's Editorial tab](screenshots/screenshot-2-editorial.png)

### Solutions

![Dislike count on a community solution post](screenshots/screenshot-3-solutions.png)

### Comments

![Dislike count on a community solution post](screenshots/screenshot-4-comments.png)

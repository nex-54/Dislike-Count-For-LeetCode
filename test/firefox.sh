#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

# Validate exactly what build.sh ships, without replacing a local release zip.
work_dir=$(mktemp -d)
trap 'rm -rf "$work_dir"' EXIT
trap 'exit 1' HUP INT TERM

./build.sh --stdout > "$work_dir/extension.zip"
unzip -p "$work_dir/extension.zip" manifest.json > "$work_dir/manifest.json"

# The linter exits non-zero only for errors, so firefox-report.js judges its
# JSON report instead and also fails on warnings and notices it does not expect.
node_modules/.bin/addons-linter --output json "$work_dir/extension.zip" > "$work_dir/report.json" || true
node test/firefox-report.js "$work_dir/report.json" "$work_dir/manifest.json"

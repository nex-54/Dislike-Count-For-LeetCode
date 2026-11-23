#!/bin/sh
set -eu
cd "$(dirname "$0")"

package() {
	set -- manifest.json background.js active.js content.js inject.js popup.html popup.js \
		icons/16.png icons/48.png icons/128.png icons/16-gray.png icons/48-gray.png icons/128-gray.png
	# zip -MM rejects missing inputs but accepts directories as archive entries.
	for file in "$@"; do
		[ -f "$file" ] || { echo "build.sh: not a regular file: $file" >&2; exit 1; }
	done
	zip -qX -MM - "$@"
}

if [ "$#" -eq 1 ] && [ "$1" = --stdout ]; then
	package
	exit
fi
[ "$#" -eq 0 ] || { echo "usage: build.sh [--stdout]" >&2; exit 1; }

version=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' manifest.json)
out="dislike-count-for-leetcode-$version.zip"
if [ -L "$out" ] || { [ -e "$out" ] && [ ! -f "$out" ]; }; then
	echo "build.sh: not a regular file: $out" >&2
	exit 1
fi

# Replace the previous ZIP only after packaging succeeds.
work_dir=$(mktemp -d ./.build.XXXXXXXX)
trap 'rm -rf "$work_dir"' EXIT
trap 'exit 1' HUP INT TERM
package > "$work_dir/extension.zip"
mv -f "$work_dir/extension.zip" "$out"
echo "built $out"

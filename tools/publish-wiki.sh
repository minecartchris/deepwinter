#!/bin/sh
# Rebuilds the wiki and pushes it to GitHub's Wiki tab.
# Pictures are loaded from docs/wiki on main, so push main first.
set -e
cd "$(dirname "$0")/.."
node tools/make-wiki.js
tmp=$(mktemp -d)
git clone -q https://github.com/minecartchris/deepwinter.wiki.git "$tmp"
rm -f "$tmp"/*.md
cp build/github-wiki/*.md "$tmp"/
cd "$tmp"
git add -A
git diff --cached --quiet && { echo "Wiki is already up to date."; exit 0; }
git commit -q -m "${1:-Update wiki}"
git push -q origin HEAD
echo "Wiki published."

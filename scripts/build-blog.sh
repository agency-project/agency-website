#!/bin/sh
# Regenerate the blog post pages from their Markdown sources in blog/posts/.
# Needs uv (https://docs.astral.sh/uv/). Edit the .md files (posts and blog/index.md), run this, and commit both.
set -e
cd "$(dirname "$0")/.."
build() { uv run -q --no-project --with markdown --with beautifulsoup4 python -I scripts/build_blog.py "$@"; }
build blog/posts/agency-cli.md blog/agency-cli/index.html --site News 2026-12-13 /blog/figures
build --index blog/index.md blog/index.html

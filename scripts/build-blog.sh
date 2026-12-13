#!/bin/sh
# Regenerate the blog post pages from their Markdown sources in blog/posts/.
# Needs uv (https://docs.astral.sh/uv/). Edit the .md files, run this, and commit both.
set -e
cd "$(dirname "$0")/.."
build() { uv run -q --no-project --with markdown --with beautifulsoup4 python -I scripts/build_blog.py "$@"; }
build blog/posts/agency-cli.md blog/agency-cli/index.html --site News 2026-12-13 /blog/figures
build blog/posts/cost-optimizations.md blog/cost-optimizations/index.html --site Research 2026-12-13 /blog/figures

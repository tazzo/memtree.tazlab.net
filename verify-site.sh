#!/bin/sh
set -eu

SITE_DIR="site"
FAIL=0

fail() {
  printf 'FAIL: %s\n' "$1" >&2
  FAIL=1
}

[ -d "$SITE_DIR" ] || { fail "missing directory $SITE_DIR"; exit 1; }

# 1. Required files exist and are non-empty
for f in index.html system.html setup.html faq.html styles.css app.js favicon.svg robots.txt; do
  if [ ! -s "$SITE_DIR/$f" ]; then
    fail "missing or empty $SITE_DIR/$f"
  fi
done

# 2. Check HTML basics, Johnny Decimal credit, and no broken local href/src
for page in index.html system.html setup.html faq.html; do
  p="$SITE_DIR/$page"
  grep -q '<!doctype html>' "$p" || fail "$page missing <!doctype html>"
  grep -q '<html lang="en">' "$p" || fail "$page missing lang=\"en\""
  grep -q 'styles.css' "$p" || fail "$page does not load styles.css"
  grep -q 'app.js' "$p" || fail "$page does not load app.js"
  grep -q 'favicon.svg' "$p" || fail "$page does not reference favicon.svg"
  grep -qi 'johnny' "$p" || fail "$page missing Johnny Decimal credit"
  grep -q 'https://github.com/tazzo/memtree.md' "$p" || fail "$page missing GitHub repo link"
  # Ensure no graph.sh / graph.html leftover references
  if grep -Eq 'graph\.(sh|html)' "$p"; then
    fail "$page references retired graph.sh/graph.html"
  fi

  # Extract local relative href/src attributes (skip http(s), mailto, #, data:)
  grep -oE '(href|src)="[^"]+"' "$p" \
    | sed -E 's/^(href|src)="([^"]+)"$/\2/' \
    | while IFS= read -r ref; do
        case "$ref" in
          http://*|https://*|mailto:*|\#*|data:*) continue ;;
        esac
        target="${ref%%#*}"
        target="${target%%\?*}"
        [ -z "$target" ] && continue
        if [ ! -e "$SITE_DIR/$target" ]; then
          printf 'FAIL: %s references missing local target "%s"\n' "$page" "$ref" >&2
          exit 1
        fi
      done || FAIL=1
done

# 3. Validate JS syntax when node is available
if command -v node >/dev/null 2>&1; then
  node --check "$SITE_DIR/app.js" || fail "app.js syntax check failed"
fi

# 4. Ensure no retired external CDNs or tracking scripts leaked in
for f in "$SITE_DIR"/*.html "$SITE_DIR/styles.css" "$SITE_DIR/app.js"; do
  if grep -Eq 'fonts\.googleapis\.com|cdn\.jsdelivr\.net|unpkg\.com|googletagmanager\.com|google-analytics\.com' "$f"; then
    fail "$f references an external CDN or analytics script"
  fi
done

if [ "$FAIL" -ne 0 ]; then
  exit 1
fi

printf 'OK: verified %s (4 pages, local links, credits, offline assets)\n' "$SITE_DIR"

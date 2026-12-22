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
for f in \
  index.html system.html setup.html faq.html \
  styles.css app.js robots.txt site.webmanifest \
  favicon.ico favicon-16x16.png favicon-32x32.png favicon-48x48.png \
  apple-touch-icon.png icon-192.png icon-512.png \
  logo-64.png logo-128.png logo-256.png; do
  if [ ! -s "$SITE_DIR/$f" ]; then
    fail "missing or empty $SITE_DIR/$f"
  fi
done

# 2. Verify binary magic bytes for PNG and ICO assets (catch base64-wrapped files)
python3 - "$SITE_DIR" <<'PY' || FAIL=1
import os, sys
site = sys.argv[1]
pngs = [
    "favicon-16x16.png", "favicon-32x32.png", "favicon-48x48.png",
    "apple-touch-icon.png", "icon-192.png", "icon-512.png",
    "logo-64.png", "logo-128.png", "logo-256.png",
]
for name in pngs:
    p = os.path.join(site, name)
    hdr = open(p, "rb").read(8)
    if hdr != b"\x89PNG\r\n\x1a\n":
        print(f"FAIL: {name} is not a real binary PNG (magic={hdr!r})", file=sys.stderr)
        sys.exit(1)
ico = os.path.join(site, "favicon.ico")
hdr = open(ico, "rb").read(4)
if hdr != b"\x00\x00\x01\x00":
    print(f"FAIL: favicon.ico is not a real binary ICO (magic={hdr!r})", file=sys.stderr)
    sys.exit(1)
PY

# 3. Check HTML basics, icon links, Johnny Decimal credit, and no broken local href/src
for page in index.html system.html setup.html faq.html; do
  p="$SITE_DIR/$page"
  grep -q '<!doctype html>' "$p" || fail "$page missing <!doctype html>"
  grep -q '<html lang="en">' "$p" || fail "$page missing lang=\"en\""
  grep -q 'styles.css' "$p" || fail "$page does not load styles.css"
  grep -q 'app.js' "$p" || fail "$page does not load app.js"
  grep -q 'favicon.ico' "$p" || fail "$page does not reference favicon.ico"
  grep -q 'apple-touch-icon.png' "$p" || fail "$page does not reference apple-touch-icon.png"
  grep -q 'site.webmanifest' "$p" || fail "$page does not reference site.webmanifest"
  grep -q 'logo-128.png' "$p" || fail "$page does not reference logo-128.png"
  grep -qi 'johnny' "$p" || fail "$page missing Johnny Decimal credit"
  grep -q 'https://github.com/tazzo/memtree.md' "$p" || fail "$page missing GitHub repo link"
  if grep -Eq 'graph\.(sh|html)' "$p"; then
    fail "$page references retired graph.sh/graph.html"
  fi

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

# 4. Validate JS syntax when node is available
if command -v node >/dev/null 2>&1; then
  node --check "$SITE_DIR/app.js" || fail "app.js syntax check failed"
fi

# 5. Ensure no retired external CDNs or tracking scripts leaked in
for f in "$SITE_DIR"/*.html "$SITE_DIR/styles.css" "$SITE_DIR/app.js"; do
  if grep -Eq 'fonts\.googleapis\.com|cdn\.jsdelivr\.net|unpkg\.com|googletagmanager\.com|google-analytics\.com' "$f"; then
    fail "$f references an external CDN or analytics script"
  fi
done

if [ "$FAIL" -ne 0 ]; then
  exit 1
fi

printf 'OK: verified %s (4 pages, binary PNG/ICO icons, manifest, links, credits)\n' "$SITE_DIR"

#!/usr/bin/env bash
# Live checks against a deployed Ring Rosie. Usage: bash scripts/smoke.sh <base-url>
# Read-only and safe to run at any time. SITE_HOST (optional) adds a TLS certificate check.
set -uo pipefail
BASE="${1:?usage: smoke.sh <base-url>}"; BASE="${BASE%/}"
SITE_HOST="${SITE_HOST:-}"
pass=0; fail=0
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

ok() { pass=$((pass + 1)); echo "  ✓ $1"; }
bad() { fail=$((fail + 1)); echo "  ✗ $1"; [[ -n "${GITHUB_ACTIONS:-}" ]] && echo "::error title=Smoke test::$1"; }
fetch() { local name=$1; shift; curl -sS --max-time 30 -D "$tmp/$name.h" -o "$tmp/$name.b" -w '%{http_code}' "$@" 2>/dev/null || echo 000; }
header() { grep -i "^$2:" "$tmp/$1.h" | head -1 | cut -d' ' -f2- | tr -d '\r'; }
expect() { [[ "$2" == "$3" ]] && ok "$1 → $3" || bad "$1: expected $3, got $2"; }
expect_header() { local v; v=$(header "$1" "$2"); [[ "$v" == *"$3"* ]] && ok "$2 contains '$3'" || bad "$2: expected '$3', got '${v:-missing}'"; }

echo "Smoke test: $BASE"
echo "Health"
expect "GET /api/health" "$(fetch health "$BASE/api/health")" 200
grep -q '"status":"ok"' "$tmp/health.b" && ok "status ok" || bad "health: $(head -c 300 "$tmp/health.b")"
if [[ -n "${GITHUB_ACTIONS:-}" ]]; then grep -qE '"commit":"[0-9a-f]{7,40}"' "$tmp/health.b" && ok "commit reported" || bad "health has no build commit"; fi
[[ "$(header health x-trace-id)" =~ ^[0-9a-f]{32}$ ]] && ok "trace id present" || bad "trace id missing"

echo "Page and headers"
expect "GET /" "$(fetch home "$BASE/")" 200
grep -q "Ring Rosie" "$tmp/home.b" && ok "home page renders" || bad "home page has no title"
expect_header home content-security-policy "script-src 'self'"
expect_header home content-security-policy "frame-ancestors 'none'"
expect_header home strict-transport-security "max-age=63072000"
expect_header home x-content-type-options "nosniff"
expect_header home permissions-policy "microphone=(self)"
[[ -z "$(header home set-cookie)" ]] && ok "no cookie" || bad "a cookie was set"
for a in robots.txt theme.js config.js voice.js app.js styles.css favicon.svg fonts/baloo-2.woff2 fonts/atkinson-400.woff2 fonts/atkinson-700.woff2; do expect "GET /$a" "$(fetch a "$BASE/$a")" 200; done

echo "Refusals (plain 404 or 405, never the home page)"
for p in /.env /.git/HEAD /wp-login.php /src/index.js /api/nope; do expect "GET $p" "$(fetch p "$BASE$p")" 404; done
expect "POST /" "$(fetch p -X POST --data x "$BASE/")" 405

if [[ -n "$SITE_HOST" ]]; then
  echo "TLS ($SITE_HOST)"
  if echo | openssl s_client -servername "$SITE_HOST" -connect "$SITE_HOST:443" 2>/dev/null | openssl x509 -noout -checkend 1209600 >/dev/null 2>&1; then ok "certificate valid for 14 more days"; else bad "certificate missing or expiring within 14 days"; fi
fi
echo; echo "$pass passed, $fail failed"
[[ "$fail" -eq 0 ]]

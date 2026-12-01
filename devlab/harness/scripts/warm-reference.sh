#!/usr/bin/env bash
# Retry the PUBLIC reference fixture only, on a recognized upstream download error.
set -euo pipefail
: "${DEVLAB_ROOT:?}"
[[ "$(id -u)" != 0 && "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]] || exit 1
[[ "${DEVLAB_PLUGIN_PATH:-}" == .devlab-harness/fixtures/smoke-plugin ]] || { echo "Public reference fixture required"; exit 1; }
[[ "${DEVLAB_SPECS_PATH:-}" == .devlab-harness/fixtures/specs ]] || exit 1
[[ "${DEVLAB_VAULT_PATH:-}" == .devlab-harness/fixtures/vault ]] || exit 1
cd "$(realpath "$DEVLAB_ROOT")"
node .devlab-harness/scripts/prepare.mjs
log="$(mktemp)"
trap 'rm -f -- "$log"' EXIT
for attempt in 1 2 3; do
  if (cd .devlab-harness && xvfb-run -a -s "-screen 0 1440x1000x24" npm run test:e2e) >"$log" 2>&1; then
    sed -E 's#https://[^[:space:]?]+\?[^[:space:]]+#https://[redacted-download-url]#g' "$log"
    exit 0
  fi
  sed -E 's#https://[^[:space:]?]+\?[^[:space:]]+#https://[redacted-download-url]#g' "$log"
  if [[ "$attempt" == 3 ]] || ! grep -qiE 'Failed to download and setup Obsidian' "$log" || ! grep -qiE 'jwt:expired|Response code (429|502|503|504|618)|ECONNRESET|ETIMEDOUT' "$log"; then
    echo "Reference warm-up failed; no private desktop execution authorized."
    exit 1
  fi
  echo "Recognized upstream download failure; retry $((attempt+1))/3."
  sleep "$((attempt*5))"
done

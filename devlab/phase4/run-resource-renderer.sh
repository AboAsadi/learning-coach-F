#!/usr/bin/env bash
# LEGACY Linux-only local runner. Windows CI uses run-resource-renderer.ps1.
# Synthetic-only course fixture. Warm public desktop assets using the no-op plugin first.
set -euo pipefail
repo="$(cd "$(dirname "$0")/../.." && pwd)"
harness="$repo/devlab/harness"
report="$repo/resource-renderer-results"
[[ ! -e "$report" ]] || { echo 'Fresh report directory required' >&2; exit 2; }
mkdir "$report"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
mkdir "$scratch"/{cache,warmhome,home,warm,course}
for name in warm course; do
 mkdir "$scratch/$name/specs" "$scratch/$name/vault"
 printf '# Synthetic fixture\n' > "$scratch/$name/vault/Welcome.md"
done
cp -a "$repo/devlab/reference" "$scratch/warm/plugin"
cat > "$scratch/warm/specs/warm.e2e.mjs" <<'EOF'
import {browser,expect} from '@wdio/globals';
describe('public asset warmup',()=>{it('runs reference only',async()=>{expect(String(await browser.getObsidianVersion())).toBe('1.15.1');});});
EOF
(cd "$harness"; if [[ -f package-lock.json ]]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi)
prepare(){
 DEVLAB_ROOT="$scratch/$1" DEVLAB_PLUGIN_PATH=plugin DEVLAB_VAULT_PATH=vault DEVLAB_SPECS_PATH=specs DEVLAB_OBSIDIAN_VERSION=1.15.1 DEVLAB_INSTALLER_VERSION=1.15.1 DEVLAB_MOCHA_TIMEOUT_MS=180000 node "$harness/scripts/prepare.mjs"
}
prepare warm
(cd "$harness"; env -i PATH="$PATH" HOME="$scratch/warmhome" USER=devlab LOGNAME=devlab XDG_CONFIG_HOME="$scratch/warmhome/.config" XDG_CACHE_HOME="$scratch/warmhome/.cache" XDG_DATA_HOME="$scratch/warmhome/.local/share" DEVLAB_ROOT="$scratch/warm" DEVLAB_CACHE_DIR="$scratch/cache" CI=true LANG=C.UTF-8 xvfb-run -a npm run test:e2e) > "$scratch/warm.log" 2>&1 || { echo 'Public asset warmup failed'; exit 1; }
cp -a "$scratch/warmhome/." "$scratch/home/"
node "$repo/devlab/phase4/build-resource-fixture.mjs" "$scratch/course/plugin" > "$report/source.json"
cp "$repo/devlab/phase4/specs/"*.mjs "$scratch/course/specs/"
node --check "$scratch/course/plugin/main.js"
prepare course
(cd "$harness"; DEVLAB_ROOT="$scratch/course" DEVLAB_CACHE_DIR="$scratch/cache" DEVLAB_ISOLATED_HOME="$scratch/home" bash scripts/run-isolated-linux.sh xvfb-run -a npm run test:e2e) > "$scratch/course.log" 2>&1 || { echo 'Offline educational renderer run failed; no online fallback'; grep -oE 'fixture absent|unexpected idle manager|educational DOM changed|unexpected render count: [0-9]+|idle resource leak|worker output mismatch|close resource leak|resource_[a-z_]+|network isolation required|javascript error|Cannot find module|ReferenceError|TypeError|SyntaxError|script timeout|timeout after [0-9]+ms|ERR_[A-Z_]+|segmentation fault' "$scratch/course.log" | sort -u | head -40 || true; node "$repo/devlab/phase4/synthetic-failure-tail.mjs" "$scratch/course.log" "$scratch" "$repo" || true; exit 1; }
# Both distinct test outcomes are required; do not turn a worker failure into a pass.
node --input-type=module -e 'import fs from "node:fs";const lines=fs.readFileSync(process.argv[1],"utf8").split("\n");function read(marker){const matches=lines.filter(l=>l.includes(marker+" {"));if(matches.length!==1)throw Error("missing or ambiguous aggregate "+marker);return JSON.parse(matches[0].slice(matches[0].indexOf(marker+" ")+marker.length+1));}const r=read("DEVLAB_RESOURCE_RENDERER"),w=read("DEVLAB_RESOURCE_WORKER"),a=read("DEVLAB_ADAPTIVE_RENDERER");if(r.synthetic!==true||r.measured_renders!==150||r.idle_timer_active||!r.closed||w.synthetic!==true||w.backend!=="web_worker"||w.probe.status!=="completed"||w.worker_active||w.reserved_bytes||!w.closed)throw Error("invalid renderer aggregate");if(a.synthetic!==true||a.initial!=="efficiency"||a.balanced!=="balanced"||a.performance!=="performance"||!a.high||!a.activity||!a.domEqual||a.job!=="complete"||a.ran!==1||!a.idle||!a.closed||a.reserved_bytes)throw Error("invalid adaptive renderer aggregate");console.log("DEVLAB_ADAPTIVE_RENDERER "+JSON.stringify(a));console.log("DEVLAB_RESOURCE_RENDERER "+JSON.stringify(r));console.log("DEVLAB_RESOURCE_WORKER "+JSON.stringify(w));' "$scratch/course.log"

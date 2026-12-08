#!/usr/bin/env bash
# Synthetic-only course fixture. Warm public desktop assets using the no-op plugin first.
set -euo pipefail
repo="$(cd "$(dirname "$0")/../.." && pwd)"
harness="$repo/devlab/harness"
report="$repo/course-profile-results"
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
node "$repo/devlab/phase2/build-course-fixture.mjs" "$scratch/course/plugin" > "$report/source.json"
cp "$repo/devlab/phase2/course-specs/"*.mjs "$scratch/course/specs/"
prepare course
cp "$repo/devlab/phase2/helpers/"{chromium-profiler,chromium-trace,node-profiler}.mjs "$harness/runtime-specs/_devlab/"
(cd "$harness"; DEVLAB_ROOT="$scratch/course" DEVLAB_CACHE_DIR="$scratch/cache" DEVLAB_ISOLATED_HOME="$scratch/home" bash scripts/run-isolated-linux.sh xvfb-run -a npm run test:e2e) > "$scratch/course.log" 2>&1 || { echo 'Offline educational renderer run failed; no online fallback'; exit 1; }
cp "$scratch/course/course-hub-profile.json" "$report/course-hub-profile.json"
node --input-type=module -e 'import fs from "node:fs";const x=JSON.parse(fs.readFileSync(process.argv[1]));console.log(JSON.stringify({open_view_ms:x.open_view_ms,plain:x.plain.map(r=>r.result.render_ms),cdp:x.profiles.map(r=>({mode:r.mode,status:r.status,samples:r.cpu?.sample_count??null,trace_events:r.trace?.event_count??null,renderer_threads:r.trace?.renderer_main_threads??null}))}));' "$report/course-hub-profile.json"

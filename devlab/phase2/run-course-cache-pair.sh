#!/usr/bin/env bash
# Synthetic-only course fixture. Warm public desktop assets using the no-op plugin first.
set -euo pipefail
repo="$(cd "$(dirname "$0")/../.." && pwd)"
harness="$repo/devlab/harness"
report="$repo/course-cache-pair-results"
[[ ! -e "$report" ]] || { echo 'Fresh report directory required' >&2; exit 2; }
mkdir "$report"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
mkdir "$scratch"/{cache,warmhome,warm}
for name in warm; do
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
# Alternate independent fresh homes. Public download occurs only in the no-op warmup.
sequence=(baseline candidate candidate baseline baseline candidate candidate baseline baseline candidate)
for i in 0 1 2 3 4 5 6 7 8 9; do
 variant="${sequence[$i]}"; name="case-$i"; home="$scratch/home-$i"
 mkdir "$scratch/$name" "$scratch/$name/specs" "$scratch/$name/vault" "$home" "$report/$name"
 printf '# Synthetic fixture\n' > "$scratch/$name/vault/Welcome.md"
 cp -a "$scratch/warmhome/." "$home/"
 node "$repo/devlab/phase2/build-course-fixture.mjs" "$scratch/$name/plugin" "$variant" > "$report/$name/source.json"
 cp "$repo/devlab/phase2/course-specs/"*.mjs "$scratch/$name/specs/"
 prepare "$name"
 cp "$repo/devlab/phase2/helpers/"{chromium-profiler,chromium-trace,node-profiler}.mjs "$harness/runtime-specs/_devlab/"
 (cd "$harness"; DEVLAB_ROOT="$scratch/$name" DEVLAB_CACHE_DIR="$scratch/cache" DEVLAB_ISOLATED_HOME="$home" bash scripts/run-isolated-linux.sh xvfb-run -a npm run test:e2e) > "$scratch/$name.log" 2>&1 || { echo "Offline educational renderer case failed: $name"; exit 1; }
 cp "$scratch/$name/course-hub-profile.json" "$report/$name/course-hub-profile.json"
done
node "$repo/devlab/phase3/compare-course-cache.mjs" "$report"

#!/usr/bin/env bash
# Synthetic-only, Linux. No production networking for consumer execution.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
harness="$repo/devlab/harness"
notes="${1:-100}"; repeats="${2:-1}"; duration="${3:-0}"
[[ "$notes" =~ ^(100|1000|5000|20000|50000)$ && "$repeats" =~ ^[1-5]$ && "$duration" =~ ^[0-9]{1,5}$ ]] || exit 2
((duration<=28800)) || exit 2
[[ "$(uname -s)" == Linux ]] || { echo 'Linux isolation required' >&2; exit 2; }
# Artifacts outside temporary vaults, with no raw logs/screenshots/DOM.
report="$repo/devlab-comparison-results"
[[ ! -e "$report" ]] || { echo 'Remove or rename previous results before a fresh comparison' >&2; exit 2; }
mkdir "$report"
scratch="$(mktemp -d "${RUNNER_TEMP:-/tmp}/lc-devlab.XXXXXXXX")"
trap 'rm -rf -- "$scratch"' EXIT
cache="$scratch/cache"; warmhome="$scratch/warm-home"; mkdir "$cache" "$warmhome"
# Baseline pinned to the exact main revision from which PR17 started.
baseline=9bc0670f7e57fe82c4bf645498e8bbeddff76301
candidate="$(git -C "$repo" rev-parse HEAD)"
mkdir "$scratch/baseline"
git -C "$repo" archive "$baseline" plugin/markdown-learning-coach-6.4.1 | tar -x -C "$scratch/baseline"
base_plugin="$scratch/baseline/plugin/markdown-learning-coach-6.4.1"
candidate_plugin="$repo/plugin/markdown-learning-coach-6.4.1"
(cd "$base_plugin"; node build.mjs; node --check main.js)
(cd "$candidate_plugin"; npm run check)
(cd "$harness"; if [[ -f package-lock.json ]]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi)
# Save actual versions, not a guessed latest string.
make_case(){
  local name="$1" kind="$2" source="$3" size="$4" secs="$5"
  local dir="$scratch/$name"
  mkdir -p "$dir/plugin" "$dir/specs"
  cp "$source/main.js" "$source/manifest.json" "$dir/plugin/"
  local extra='[]'
  if [[ "$kind" != reference && "$kind" != warmup ]]; then
    cp "$source/styles.css" "$source/telemetry-v4-worker.js" "$dir/plugin/"
    extra='["telemetry-v4-worker.js"]'
  fi
  cp "$repo/devlab/specs/"*.mjs "$dir/specs/"
  node "$harness/scripts/generate-performance-vault.mjs" "$dir/vault" "$size"
  node -e 'const fs=require("fs");const [file,kind,n,d,q]=process.argv.slice(1);fs.writeFileSync(file,JSON.stringify({case:kind,vault_notes:+n,duration_seconds:+d,require_quality:q==="1"}));' "$dir/plan.json" "$kind" "$size" "$secs" "${DEVLAB_REQUIRE_QUALITY:-0}"
  DEVLAB_ROOT="$dir" DEVLAB_PLUGIN_PATH=plugin DEVLAB_VAULT_PATH=vault DEVLAB_SPECS_PATH=specs DEVLAB_EXTRAS="$extra" \
    DEVLAB_OBSIDIAN_VERSION="${obsidian_version:-latest}" DEVLAB_INSTALLER_VERSION="${installer_version:-latest}" \
    DEVLAB_MOCHA_TIMEOUT_MS="$((secs*1000+300000))" node "$harness/scripts/prepare.mjs"
}
# Only the no-op reference plugin is ever launched with access to public downloads.
make_case warm warmup "$repo/devlab/reference" 100 0
(cd "$harness"; env -i PATH="$PATH" HOME="$warmhome" USER=devlab LOGNAME=devlab \
  XDG_CONFIG_HOME="$warmhome/.config" XDG_CACHE_HOME="$warmhome/.cache" XDG_DATA_HOME="$warmhome/.local/share" \
  DEVLAB_ROOT="$scratch/warm" DEVLAB_CACHE_DIR="$cache" CI=true LANG=C.UTF-8 \
  xvfb-run -a -s '-screen 0 1440x1000x24' npm run test:e2e) 2>&1 | tee "$scratch/warm.log"
node "$repo/devlab/extract-report.mjs" "$scratch/warm.log" "$scratch/warm/.devlab-reports/learning-coach-benchmark.json" warmup 100 0 "$report/runtime.json"
runtime="$report/runtime.json"
obsidian_version="$(node -e 'const x=require(process.argv[1]);if(!x.appVersion)throw Error("missing version");process.stdout.write(String(x.appVersion));' "$runtime")"
installer_version="$(node -e 'const x=require(process.argv[1]);if(!x.installerVersion)throw Error("missing installer");process.stdout.write(String(x.installerVersion));' "$runtime")"
node -e 'const fs=require("fs");fs.writeFileSync(process.argv[1],JSON.stringify({baseline:process.argv[2],candidate:process.argv[3],notes:+process.argv[4],repeats:+process.argv[5],duration_seconds:+process.argv[6]},null,2))' "$report/plan.json" "$baseline" "$candidate" "$notes" "$repeats" "$duration"
if [[ "${DEVLAB_CRASH_ONLY:-0}" == 1 ]]; then
  name=crash;dir="$scratch/$name";home="$scratch/home-$name"
  mkdir "$home";cp -a "$warmhome/." "$home/"
  make_case "$name" crash-write "$candidate_plugin" 100 0
  # Replace only runtime specs. Keep the same disposable vault across restart.
  rm -rf "$harness/runtime-specs"
  mkdir "$harness/runtime-specs"
  cp "$repo/devlab/crash-specs/crash.e2e.mjs" "$harness/runtime-specs/"
  (cd "$harness"; DEVLAB_ROOT="$dir" DEVLAB_CACHE_DIR="$cache" DEVLAB_ISOLATED_HOME="$home" \
    bash scripts/run-isolated-linux.sh timeout 180s xvfb-run -a -s '-screen 0 1440x1000x24' npm run test:e2e) > "$scratch/crash-write.log" 2>&1 || true
  grep -Fq DEVLAB_RENDERER_DISCONNECTED "$scratch/crash-write.log" || { echo "Renderer disconnect evidence missing" >&2; exit 1; }
  node "$repo/devlab/check-crash-boundary.mjs" "$dir" > "$report/crash-boundary.json"
  # Do not call prepare again: the exact same vault and WAL must be reopened.
  node -e 'const fs=require("fs"),f=process.argv[1];const p=JSON.parse(fs.readFileSync(f));p.case="crash-recover";fs.writeFileSync(f,JSON.stringify(p));' "$dir/plan.json"
  (cd "$harness"; DEVLAB_ROOT="$dir" DEVLAB_CACHE_DIR="$cache" DEVLAB_ISOLATED_HOME="$home" \
    bash scripts/run-isolated-linux.sh timeout 180s xvfb-run -a -s '-screen 0 1440x1000x24' npm run test:e2e) 2>&1 | tee "$scratch/crash-recover.log"
  node -e 'const fs=require("fs"),text=fs.readFileSync(process.argv[1],"utf8"),marker="DEVLAB_CRASH_RESULT ";const rows=text.split("\n").filter(l=>l.includes(marker));if(rows.length!==1)throw Error("crash_result_missing");const r=JSON.parse(rows[0].slice(rows[0].indexOf(marker)+marker.length));if(r.old_status!=="interrupted"||r.old_record_replayed_exactly_once!==true||r.wal_removed!==true||r.new_session_active!==true||r.old_boundary_unknown!==true)throw Error("crash_recovery_failed");fs.writeFileSync(process.argv[2],JSON.stringify(r,null,2));' "$scratch/crash-recover.log" "$report/crash-recovery-result.json"
  cat "$report/crash-recovery-result.json"
  exit 0
fi
failed=0
for ((i=1;i<=repeats;i++)); do
  # Alternate order to reduce warm-cache/order bias.
  cases=(reference baseline adaptive efficiency balanced performance observe)
  if (( i%2==0 )); then cases=(observe performance balanced efficiency adaptive baseline reference); fi
  if [[ -n "${DEVLAB_ONLY_CASE:-}" ]]; then
    [[ "$DEVLAB_ONLY_CASE" =~ ^(reference|baseline|adaptive|efficiency|balanced|performance|observe)$ ]] || exit 2
    cases=("$DEVLAB_ONLY_CASE")
  fi
  for kind in "${cases[@]}"; do
    name="$kind-$i"; dir="$scratch/$name"; home="$scratch/home-$name"
    mkdir "$home"; cp -a "$warmhome/." "$home/"
    source="$candidate_plugin"
    [[ "$kind" != baseline ]] || source="$base_plugin"
    [[ "$kind" != reference ]] || source="$repo/devlab/reference"
    make_case "$name" "$kind" "$source" "$notes" "$duration"
    status=0
    (cd "$harness"; DEVLAB_ROOT="$dir" DEVLAB_CACHE_DIR="$cache" DEVLAB_ISOLATED_HOME="$home" \
      bash scripts/run-isolated-linux.sh xvfb-run -a -s '-screen 0 1440x1000x24' npm run test:e2e) 2>&1 | tee "$scratch/$name.log" || status=$?
    mkdir "$report/$name"
    printf '{"exit_code":%d}\n' "$status" > "$report/$name/execution.json"
    node "$repo/devlab/extract-report.mjs" "$scratch/$name.log" "$dir/.devlab-reports/learning-coach-benchmark.json" "$kind" "$notes" "$duration" "$report/$name/learning-coach-benchmark.json" || status=1;
    if ((status!=0)); then failed=1; fi
    # Delete all synthetic raw logs and disposable homes immediately after each run.
    rm -rf -- "$dir" "$home"
  done
done
node "$harness/scripts/compare-performance.mjs" "$report" "$report/comparison.json" || failed=1
if [[ -f "$report/comparison.json" ]]; then cat "$report/comparison.json"; fi
exit "$failed"

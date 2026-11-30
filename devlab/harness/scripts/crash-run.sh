#!/usr/bin/env bash
# Disposable GitHub-hosted Linux only. Namespace init exits to terminate ONLY its namespace.
set -euo pipefail
[[ "$(uname -s)" == Linux && "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]] || { echo 'Disposable hosted runner required' >&2; exit 1; }
[[ "$(id -u)" != 0 && $# == 0 ]] || exit 1
: "${DEVLAB_ROOT:?}"
root="$(realpath "$DEVLAB_ROOT")"
[[ -f "$root/.devlab-crash/before.json" && ! -e "$root/.devlab-crash/ready.json" ]] || { echo 'Fresh crash fixture required' >&2; exit 1; }
uid="$(id -u)"; gid="$(id -g)"
sudo unshare --net --pid --fork --mount-proc --kill-child=SIGKILL -- /bin/bash -eu -c '
  uid="$1"; gid="$2"; home="$3"; paths="$4"; root="$5"
  ip link set lo up
  test "$(ip -o link show | wc -l)" -eq 1
  ip -o link show lo >/dev/null
  test -z "$(ip route show default)"
  test -z "$(ip -6 route show default)"
  exec setpriv --reuid "$uid" --regid "$gid" --init-groups --no-new-privs --bounding-set=-all /usr/bin/env -i HOME="$home" PATH="$paths" DEVLAB_ROOT="$root" DEVLAB_ISOLATED=1 DEVLAB_CONFIG_FILE=.devlab-crash/before.json CI=true node "$root/.devlab-harness/scripts/crash-supervisor.mjs"
' crash "$uid" "$gid" "$HOME" "$PATH" "$root"

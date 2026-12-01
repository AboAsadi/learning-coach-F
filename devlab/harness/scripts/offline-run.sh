#!/usr/bin/env bash
# Linux disposable runner only. Network namespace has loopback and no external interfaces.
set -euo pipefail
[[ "$(uname -s)" == Linux && "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]] || { echo 'Requires disposable GitHub-hosted Linux runner' >&2; exit 1; }
[[ "$(id -u)" != 0 && $# -gt 0 ]] || exit 1
: "${DEVLAB_ROOT:?}"
uid="$(id -u)"; gid="$(id -g)"
sudo unshare --net -- /bin/bash -eu -c '
  uid="$1"; gid="$2"; home="$3"; paths="$4"; root="$5"; shift 5
  ip link set lo up
  test "$(ip -o link show | wc -l)" -eq 1
  ip -o link show lo >/dev/null
  test -z "$(ip route show default)"
  test -z "$(ip -6 route show default)"
  exec setpriv --reuid "$uid" --regid "$gid" --init-groups --no-new-privs --bounding-set=-all     /usr/bin/env -i HOME="$home" PATH="$paths" DEVLAB_ROOT="$root" DEVLAB_ISOLATED=1 CI=true "$@"
' offline "$uid" "$gid" "$HOME" "$PATH" "$DEVLAB_ROOT" "$@"

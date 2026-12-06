#!/usr/bin/env bash
# Linux-only: create a fresh network namespace, no non-loopback routes, drop root
# and pass only an explicit environment. Never retry with networking enabled.
set -euo pipefail
[[ $# -ge 1 ]] || { echo 'Usage: run-isolated-linux.sh command [args...]' >&2; exit 2; }
[[ "$(uname -s)" == Linux ]] || { echo 'Linux namespace required' >&2; exit 2; }
: "${DEVLAB_ROOT:?}" "${DEVLAB_CACHE_DIR:?}" "${DEVLAB_ISOLATED_HOME:?}"
[[ -d "$DEVLAB_ROOT" && -d "$DEVLAB_CACHE_DIR" && -d "$DEVLAB_ISOLATED_HOME" ]]
[[ "$(realpath "$DEVLAB_ISOLATED_HOME")" != "$(realpath "$HOME")" ]] || { echo 'Refusing non-isolated home' >&2; exit 2; }
exec sudo --non-interactive unshare --net -- bash -eu -c '
  uid="$1"; gid="$2"; original_path="$3"; home="$4"; root="$5"; cache="$6"; shift 6
  ip link set lo up
  # The namespace must have no other interfaces or routes. Fail closed.
  [[ "$(ip -o link show | wc -l)" -eq 1 ]]
  [[ -z "$(ip route show)" && -z "$(ip -6 route show default)" ]]
  exec setpriv --reuid="$uid" --regid="$gid" --clear-groups --no-new-privs \
    env -i PATH="$original_path" HOME="$home" USER=devlab LOGNAME=devlab \
    XDG_CONFIG_HOME="$home/.config" XDG_CACHE_HOME="$home/.cache" XDG_DATA_HOME="$home/.local/share" \
    DEVLAB_ROOT="$root" DEVLAB_CACHE_DIR="$cache" DEVLAB_NETWORK_ISOLATED=1 \
    CI=true LANG=C.UTF-8 "$@"
' devlab-isolate "$(id -u)" "$(id -g)" "$PATH" "$DEVLAB_ISOLATED_HOME" "$DEVLAB_ROOT" "$DEVLAB_CACHE_DIR" "$@"

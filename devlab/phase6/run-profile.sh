#!/usr/bin/env bash
set -euo pipefail
profile="$1"
case "$profile" in
  very-low)
    docker run --rm --cpus=2 --memory=4g --memory-swap=4g -v "$GITHUB_WORKSPACE:/workspace" -w /workspace node:22-bookworm node devlab/phase6/scenario-runner.mjs --profile very-low --scenario heavy-usage
    docker run --rm --cpus=2 --memory=4g --memory-swap=4g -v "$GITHUB_WORKSPACE:/workspace" -w /workspace node:22-bookworm node devlab/phase6/scenario-runner.mjs --profile very-low --scenario memory-pressure --memory-mib 512
    docker run --rm --cpus=2 --memory=4g --memory-swap=4g -v "$GITHUB_WORKSPACE:/workspace" -w /workspace node:22-bookworm node devlab/phase6/scenario-runner.mjs --profile very-low --scenario slow-disk
    ;;
  low)
    node devlab/phase6/scenario-runner.mjs --profile low --scenario normal-usage
    ;;
  medium)
    docker run --rm --cpus=4 --memory=8g --memory-swap=8g -v "$GITHUB_WORKSPACE:/workspace" -w /workspace node:22-bookworm node devlab/phase6/scenario-runner.mjs --profile medium --scenario heavy-usage
    ;;
  high)
    node devlab/phase6/scenario-runner.mjs --profile high --scenario heavy-usage
    ;;
  very-high)
    node devlab/phase6/scenario-runner.mjs --profile very-high --scenario heavy-usage
    ;;
  *)
    echo "unknown hardware profile: $profile" >&2
    exit 2
    ;;
esac

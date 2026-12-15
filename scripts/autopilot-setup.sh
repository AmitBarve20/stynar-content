#!/bin/sh
# Autopilot runs (cloud, no headless browser): fetch the Lemo-Opuscar style library so the run can read its styles
# and write a treatment. Installs no packages and renders nothing; videos are made later in render mode.
# usage (from the repo root): sh scripts/autopilot-setup.sh      prints LIB=<path> on its last line
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
if [ -d "$LIB/.git" ]; then
  git -C "$LIB" pull --quiet --ff-only || echo "! could not update $LIB; using the local copy"
else
  git clone --quiet --depth 1 https://github.com/lemomo-ai/lemo-opuscar.git "$LIB"
fi
[ -f "$LIB/AGENTS.md" ] && [ -d "$LIB/styles" ] || { echo "✗ $LIB is not the Lemo-Opuscar library"; exit 1; }
echo "styles: $(ls -d "$LIB"/styles/*/ | grep -vc _template)"
echo "LIB=$LIB"

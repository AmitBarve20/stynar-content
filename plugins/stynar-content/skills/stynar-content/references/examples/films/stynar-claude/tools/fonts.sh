#!/bin/sh
# Fonts for the film (SIL OFL 1.1, licences next to them): Kalam Bold, Patrick Hand from github.com/google/fonts.
# Files already there are kept. usage: sh tools/fonts.sh
set -e
F="$(cd "$(dirname "$0")/.." && pwd)/fonts"; mkdir -p "$F"
G=https://github.com/google/fonts/raw/main/ofl
[ -s "$F/Kalam-Bold.ttf" ] || curl -sfL -o "$F/Kalam-Bold.ttf" "$G/kalam/Kalam-Bold.ttf"
[ -s "$F/PatrickHand-Regular.ttf" ] || curl -sfL -o "$F/PatrickHand-Regular.ttf" "$G/patrickhand/PatrickHand-Regular.ttf"
echo "fonts ok"

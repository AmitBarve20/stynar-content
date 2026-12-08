#!/bin/sh
# Copies the stynar-content skill into ~/.claude/skills so Claude Code finds it in every project (Mac/Linux).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HOME/.claude/skills"
rm -rf "$HOME/.claude/skills/stynar-content"
cp -R "$HERE/plugins/stynar-content/skills/stynar-content" "$HOME/.claude/skills/stynar-content"
echo "Installed to $HOME/.claude/skills/stynar-content"

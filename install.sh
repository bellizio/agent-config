#!/usr/bin/env bash
# Links this repo's skills, instructions and Claude Code settings into each
# installed agent. Only creates symlinks; safe to re-run.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP="$HOME/.agent-config-backups/$(date +%Y%m%d-%H%M%S)"

# agent | config dir (must exist) | skills dir | instructions file
# Check paths against each agent's docs when adopting it.
AGENTS=(
  "claude|$HOME/.claude|$HOME/.claude/skills|$HOME/.claude/CLAUDE.md"
  "codex|$HOME/.codex|$HOME/.agents/skills|$HOME/.codex/AGENTS.md"
  "antigravity|$HOME/.gemini/config|$HOME/.gemini/config/skills|$HOME/.gemini/GEMINI.md"
)

# Symlink $1 -> $2, backing up anything else already at $2.
link() {
  local src="$1" dest="$2"
  if [[ -L "$dest" && "$(readlink "$dest")" == "$src" ]]; then
    return
  fi
  if [[ -e "$dest" || -L "$dest" ]]; then
    mkdir -p "$BACKUP"
    mv "$dest" "$BACKUP/$(echo "${dest#"$HOME"/}" | tr / _)"
    echo "  backed up $dest -> $BACKUP"
  fi
  mkdir -p "$(dirname "$dest")"
  ln -s "$src" "$dest"
  echo "  linked $dest"
}

# Remove symlinks in $1 that point into this repo but whose target is gone.
prune() {
  local dir="$1" entry target
  [[ -d "$dir" ]] || return 0
  for entry in "$dir"/*; do
    [[ -L "$entry" ]] || continue
    target="$(readlink "$entry")"
    if [[ "$target" == "$REPO"/* && ! -e "$target" ]]; then
      rm "$entry"
      echo "  removed stale $entry"
    fi
  done
}

for spec in "${AGENTS[@]}"; do
  IFS='|' read -r name config skills instructions <<<"$spec"
  if [[ ! -d "$config" ]]; then
    echo "$name: not installed, skipping"
    continue
  fi
  echo "$name:"
  for skill in "$REPO"/skills/*/; do
    skill="${skill%/}"
    link "$skill" "$skills/$(basename "$skill")"
  done
  prune "$skills"
  link "$REPO/AGENTS.md" "$instructions"
done

if [[ -d "$HOME/.claude" ]]; then
  echo "claude settings:"
  link "$REPO/claude/settings.json" "$HOME/.claude/settings.json"
  if [[ -f "$REPO/claude/keybindings.json" ]]; then
    link "$REPO/claude/keybindings.json" "$HOME/.claude/keybindings.json"
  fi
fi

echo "done"

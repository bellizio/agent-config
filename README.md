# agent-config

My AI coding agent setup, shared across machines: portable skills, global instructions and Claude Code settings.
Skills follow the open [Agent Skills](https://agentskills.io) standard, so any agent that supports it can use them.

## Layout

    skills/<skill-name>/SKILL.md   # my personal skills, one folder each
    AGENTS.md                      # short always-on instructions for every agent
    claude/settings.json           # Claude Code user settings (incl. enabled plugins)
    claude/mods/<mod-name>/        # my Claude Code mods (hooks plugins), loaded from here
    install.sh                     # symlinks everything into place

## Setup on a machine

    git clone git@github.com:bellizio/agent-config.git ~/Code/agent-config
    ~/Code/agent-config/install.sh

`install.sh` only creates symlinks, backs up anything it replaces to `~/.agent-config-backups/`, and skips agents that aren't installed. Re-run it after installing a new agent or adding a skill.

| | Skills | Instructions |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `~/.claude/CLAUDE.md` |
| Codex | `~/.agents/skills/` | `~/.codex/AGENTS.md` |
| Antigravity CLI (`agy`) | `~/.gemini/config/skills/` | `~/.gemini/GEMINI.md` |

Claude Code also gets `~/.claude/settings.json` linked to `claude/settings.json`.

Mods in `claude/mods/` load straight from this repo: `settings.json` lists each one in `env.CLAUDE_CODE_PLUGIN_DIRS`, so this repo has to be cloned at `~/Code/agent-config`. Despite the plural name (Claude Code picks it, not us), each entry is one mod's own folder, not a parent folder of mods: it's the env-var form of repeating `--plugin-dir`, joined with colons (`~/Code/agent-config/claude/mods/a:~/Code/agent-config/claude/mods/b`). Edits to a mod reload live. When you add a mod, append its path there.

## Day to day

- **Update a machine:** `git pull && ./install.sh`
- **Edit a skill:** edit it here, then commit and push. Other machines pick it up on pull.
- **Settings changes:** `/config` and plugin installs write to `~/.claude/settings.json`, which is this repo's file, so they show up in `git status`. Commit the ones to keep.

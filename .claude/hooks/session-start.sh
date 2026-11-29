#!/bin/bash
# SessionStart hook for Claude Code cloud sessions.
# Installs the agent-reach CLI so the committed agent-reach skill can run.
# Runs synchronously: the session waits until this finishes.
set -euo pipefail

# Local machines already have their own setup; only cloud sessions need this.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

export PATH="$HOME/.local/bin:$PATH"

# Make the CLI visible to the session's shell as well.
if [ -n "${CLAUDE_ENV_FILE:-}" ] && ! grep -qF '.local/bin' "$CLAUDE_ENV_FILE" 2>/dev/null; then
  echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$CLAUDE_ENV_FILE"
fi

# agent-reach is a global tool, not a repo dependency: install only when missing.
if ! command -v agent-reach >/dev/null 2>&1; then
  if ! command -v uv >/dev/null 2>&1; then
    python3 -m pip install --quiet --break-system-packages uv
  fi
  uv tool install --force https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
  agent-reach setup < /dev/null
fi

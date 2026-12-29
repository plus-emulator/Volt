#!/usr/bin/env bash
set -euo pipefail
[ $# -ge 3 ] || { echo "Usage: [SESSION=name] [WAIT=seconds] [VIEWPORT='390 844' TOUCH=1] open-room.sh <screenshot.png> <room id> <player id> [client address]" >&2; exit 2; }
here=$(dirname "$(realpath "$0")")
shot=$1; room=$2; player=$3; client=${4:-${CLIENT_URL:-http://localhost:32164}}
export AGENT_BROWSER_SESSION=${SESSION:-hotel}
agent-browser close >/dev/null 2>&1 || true
for attempt in 1 2 3 4; do
  agent-browser ${TOUCH:+--executable-path "$here/touch-chrome.sh"} open about:blank >/dev/null 2>&1 && agent-browser set viewport ${VIEWPORT:-1280 720} 2 >/dev/null 2>&1 && break
  sleep 2
done
agent-browser open "$client/?sso=$("$here/issue-ticket.sh" "$player")&room=$room" >/dev/null
sleep "${WAIT:-6}"
agent-browser console | grep -v vite | tail -5 || true
agent-browser errors
agent-browser screenshot "$shot"

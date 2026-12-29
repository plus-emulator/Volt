#!/usr/bin/env bash
set -euo pipefail
[ $# -ge 3 ] || { echo "Usage: [KEEP=1] [WAIT=seconds] [VIEWPORT='390 844'] open-volt.sh <screenshot.png> <room id> <player id> [Volt address]" >&2; exit 2; }
here=$(dirname "$(realpath "$0")")
shot=$1; room=$2; player=$3; volt=${4:-${VOLT_URL:-http://localhost:8098}}
export AGENT_BROWSER_SESSION=${SESSION:-volt}
agent-browser close >/dev/null 2>&1 || true
agent-browser open about:blank >/dev/null
agent-browser set viewport ${VIEWPORT:-1280 720} 2 >/dev/null
agent-browser open "$volt/?sso=$("$here/issue-ticket.sh" "$player")&room=$room" >/dev/null
sleep "${WAIT:-22}"
agent-browser errors | tail -5
agent-browser screenshot "$shot"
[ -n "${KEEP:-}" ] || agent-browser close >/dev/null

#!/usr/bin/env bash
set -euo pipefail
[ $# -eq 3 ] || { echo "Usage: prepare-worker.sh <branch> <port> <first player id>. Creates the worktree ../volt-<branch> from the current branch, two players (the id and the next one) in the databases 'plus' and 'plus_plugins', and a dev server on the port." >&2; exit 2; }
branch=$1; port=$2; first_player=$3
repository=$(git rev-parse --show-toplevel)
worktree=$(dirname "$repository")/volt-$branch
looks=("hr-515-45.hd-600-1.ch-635-92.lg-716-82.sh-735-68|F" "hr-115-42.hd-180-10.ch-255-92.lg-280-82.sh-305-62|M")

[ -d "$worktree" ] || git -C "$repository" worktree add -q -b "$branch" "$worktree"
cd "$worktree"
pnpm install --offline --frozen-lockfile >/tmp/install-"$branch".log 2>&1 || pnpm install --frozen-lockfile --prefer-offline >/tmp/install-"$branch".log 2>&1
pnpm generate:protocol >/dev/null
pnpm generate:messages >/dev/null

for step in 0 1; do
  player=$((first_player + step)); look=${looks[$step]%|*}; gender=${looks[$step]#*|}
  for database in plus plus_plugins; do
    mariadb -h"${DATABASE_HOST:-127.0.0.1}" -u"${DATABASE_USER:-root}" "$database" -e "INSERT IGNORE INTO users (id, username, \`rank\`, look, gender, motto, account_created) VALUES ($player, 'Tester$player', 1, '$look', '$gender', 'Testing', UTC_TIMESTAMP()); INSERT IGNORE INTO users_settings (user_id) VALUES ($player); INSERT IGNORE INTO user_statistics (id) VALUES ($player);"
  done
done

amp orb service start "team-$branch" --port "$port" --command 'pnpm --filter @volt/hotel dev --host 0.0.0.0 --port $PORT --strictPort' >/tmp/service-"$branch".log 2>&1
sleep 4
echo "$branch: worktree $worktree, port $port ($(curl -s -o /dev/null -w '%{http_code}' "http://localhost:$port/")), players $first_player and $((first_player + 1))"

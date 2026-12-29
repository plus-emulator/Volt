#!/usr/bin/env bash
set -euo pipefail
player_id=${1:?Usage: issue-ticket.sh <player id>. Prints a login ticket that is valid for five minutes.}
ticket="dev-$(cat /proc/sys/kernel/random/uuid)"
mariadb -h"${DATABASE_HOST:-127.0.0.1}" -u"${DATABASE_USER:-root}" "${DATABASE:-plus}" -e "UPDATE users SET auth_ticket='$ticket', auth_ticket_expires_at=UTC_TIMESTAMP()+INTERVAL 5 MINUTE, auth_ticket_exchanged=0, auth_ticket_session=NULL WHERE id=$((player_id))"
echo "$ticket"

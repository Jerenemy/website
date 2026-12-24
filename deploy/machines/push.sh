#!/bin/bash
# Put this machine's report where /admin/machines reads it. Run every two minutes by machines-report.timer.
#
#   push.sh <name> <role> [--to <ssh host>] [--via <ssh host>] [--keep-clear] [--service-user <account>]
#
# --to   the web server, over SSH; without it the report is written on this machine (the server itself)
# --via  report on another machine through its SSH login, so nothing has to be installed there
set -euo pipefail
name=$1 role=$2; shift 2
to= via= flags=()
while [ $# -gt 0 ]; do
  case $1 in
    --to) to=$2; shift 2 ;;
    --via) via=$2; shift 2 ;;
    --keep-clear) flags+=(--keep-clear); shift ;;
    --service-user) [[ $2 =~ ^[a-z0-9_-]+$ ]] || exit 2; flags+=(--service-user "$2"); shift 2 ;;
    *) echo "unknown option $1" >&2; exit 2 ;;
  esac
done
[[ $name =~ ^[a-z0-9-]+$ ]] || { echo "bad name" >&2; exit 2; }
here=$(cd "$(dirname "$0")" && pwd)
folder=${MACHINES_DIR:-personal_website/instance/machines}
ssh=(ssh -o BatchMode=yes -o ConnectTimeout=15 -o ServerAliveInterval=10 -o ServerAliveCountMax=2)
if [ -n "$via" ]; then
  report=$(timeout 60 "${ssh[@]}" "$via" "python3 - --name $name --role $(printf %q "$role") ${flags[*]}" < "$here/report.py")
else
  report=$(timeout 60 python3 "$here/report.py" --name "$name" --role "$role" "${flags[@]}")
fi
[ -n "$report" ]
# written beside, then renamed, so the page never reads half a file
save="umask 077; mkdir -p '$folder' && cat > '$folder/.$name.tmp' && mv '$folder/.$name.tmp' '$folder/$name.json'"
if [ -n "$to" ]; then
  timeout 40 "${ssh[@]}" "$to" "$save" <<< "$report"
else
  cd ~ && bash -c "$save" <<< "$report"
fi

#!/usr/bin/env bash
# Gets or updates ~/missed-my-stop, the private repo of the game at /geography, with the GitHub access this server already
# uses for its other private repo, ~/server. Nothing restarts. Git's own messages are hidden: this runs in a public log,
# and they can hold the address with its access in it.
set -euo pipefail
export GIT_TERMINAL_PROMPT=0
DIR=${GAME_DIR:-$HOME/missed-my-stop}
FROM=${SERVER_DIR:-$HOME/server}
if [ ! -e "$DIR" ]; then
  URL=$(git -C "$FROM" remote get-url origin)
  ok=""
  for NAME in missed-my-stop crosstown; do   # crosstown: its name before it was renamed
    if git clone -q "$(sed -E "s#/server(\.git)?\$#/$NAME\1#" <<<"$URL")" "$DIR" >/dev/null 2>&1; then ok=1; break; fi
  done
  [ -n "$ok" ] || { echo "This server's GitHub access does not reach the game's repo: clone it to $DIR by hand."; exit 1; }
else
  git -C "$DIR" pull -q --ff-only >/dev/null 2>&1 || { echo "Could not update $DIR: it stays as it was."; exit 1; }
fi
[ -f "$DIR/web/index.html" ] || { echo "$DIR has no web/index.html"; exit 1; }
echo "Game at $(git -C "$DIR" rev-parse --short HEAD)"

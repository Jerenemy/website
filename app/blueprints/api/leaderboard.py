"""Asteroids' high scores: what /game lists, and what the game (static/asteroids/player.js) reads and writes.

They are the game's own high_scores.json, shared: each player's best points and best level, as two
lists. It starts from the scores that file held in the game's repo.

A run gets a signed ticket when it starts and hands its score in with it. The ticket works once, and
the score has to be one that could be reached in the time since it was issued. The game runs in the
player's browser, so this stops a casual forger and not a determined one.
"""
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

import click
from flask import current_app, jsonify, request
from flask.cli import with_appcontext
from itsdangerous import BadSignature, URLSafeSerializer

from . import bp

PLACES = 10                       # as the game's get_top_scores
RUN_SECONDS = 12 * 60 * 60
POINTS_A_SECOND = 800             # well above what the best shooting keeps up
# high_scores.json as committed in Jerenemy/asteroids_: player, points, level
ORIGINAL = [("JTZ", 0, 9), ("PVV", 10, None), ("PSR", 310, None), ("CTN", 440, None), ("TCD", 700, None), ("QQQ", 1260, 6),
            ("TRG", 1970, 8), ("TNN", 2000, None), ("TNC", 2850, None), ("TOI", 3600, None), ("PRS", None, 5)]
_INITIALS = re.compile(r"[A-Z]{3}")
_REFUSED = {"ASS", "CUM", "FAG", "FUC", "FUK", "FUX", "JAP", "KKK", "KYS", "NGR", "NIG", "TIT"}


@contextmanager
def database():
    path = Path(current_app.config["ASTEROIDS_DATABASE_PATH"])
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path, timeout=10)
    connection.row_factory = sqlite3.Row
    try:
        with connection:
            if not connection.execute("SELECT 1 FROM sqlite_master WHERE name = 'scores'").fetchone():
                connection.execute("BEGIN IMMEDIATE")     # one worker makes the table, with the original's scores in it
                connection.execute("""CREATE TABLE IF NOT EXISTS scores (
                    id INTEGER PRIMARY KEY,
                    run TEXT NOT NULL UNIQUE,
                    player TEXT NOT NULL,
                    score INTEGER,
                    level INTEGER,
                    created_at TEXT NOT NULL
                )""")
                connection.executemany("INSERT OR IGNORE INTO scores (run, player, score, level, created_at) VALUES (?, ?, ?, ?, '')",
                                       [(f"original-{player}", player, score, level) for player, score, level in ORIGINAL])
            yield connection
    finally:
        connection.close()


def high_scores(connection):
    """Each player's best, in points and in level; a tie goes to whoever got there first."""
    def best(kind):
        rows = connection.execute(
            f"""SELECT player, {kind}, created_at FROM (
                    SELECT *, ROW_NUMBER() OVER (PARTITION BY player ORDER BY {kind} DESC, id) AS place
                    FROM scores WHERE {kind} IS NOT NULL)
                WHERE place = 1 ORDER BY {kind} DESC, id LIMIT ?""", (PLACES,)).fetchall()
        return [{"player": r["player"], kind: r[kind], "date": r["created_at"][:10]} for r in rows]
    return {"points": best("score"), "level": best("level")}


def _tickets():
    return URLSafeSerializer(current_app.config["SECRET_KEY"], salt="asteroids-run")


def _ticket(token):
    """(run id, seconds since it was issued), or None when the ticket is not one of ours."""
    try:
        run, issued = _tickets().loads(token if isinstance(token, str) else "")
    except (BadSignature, ValueError, TypeError):
        return None
    return run, time.time() - issued


def _seconds_to_level(level):     # level_manager.py: level n lasts 2 + 4n seconds at least
    return 2 * (level - 1) * (level + 1)


def _whole(value):
    return isinstance(value, int) and not isinstance(value, bool)


def _unavailable():
    current_app.logger.exception("Asteroids score storage unavailable")
    return jsonify({"error": "The leaderboard is unavailable."}), 503


@bp.after_request
def readable_elsewhere(response):
    """The game also runs from its own address (github.com/Jerenemy/asteroids_web), on the same board.
    Only the leaderboard is opened, and it uses no cookies."""
    if request.path.startswith("/api/leaderboard"):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Cache-Control"] = "no-store"
    return response


@bp.get("/leaderboard")
def api_leaderboard():
    try:
        with database() as connection:
            return jsonify(high_scores(connection))
    except (sqlite3.Error, OSError):
        return _unavailable()


@bp.post("/leaderboard/run")
def start_run():
    return jsonify({"run": _tickets().dumps([secrets.token_urlsafe(9), time.time()])})


@bp.post("/leaderboard")
def submit_score():
    data = request.get_json(silent=True)
    data = data if isinstance(data, dict) else {}
    player, score, level = data.get("player"), data.get("score"), data.get("level")
    if not isinstance(player, str) or not _INITIALS.fullmatch(player) or player in _REFUSED:
        return jsonify({"error": "Three letters, please."}), 422
    ticket = _ticket(data.get("run"))
    if ticket is None:
        return jsonify({"error": "Unknown run."}), 400
    run, seconds = ticket
    if (not _whole(score) or not _whole(level) or score < 0 or score % 10 or level < 1 or seconds > RUN_SECONDS
            or score > POINTS_A_SECOND * seconds or _seconds_to_level(level) > seconds + 1):
        return jsonify({"error": "That score doesn't fit the run."}), 400
    try:
        with database() as connection:
            # A retry after a lost answer is the same run: it is not saved twice and gets the same reply.
            connection.execute(
                "INSERT INTO scores (run, player, score, level, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(run) DO NOTHING",
                (run, player, score, level, datetime.now(timezone.utc).isoformat()))
            saved = connection.execute("SELECT player, score FROM scores WHERE run = ?", (run,)).fetchone()
            if (saved["player"], saved["score"]) != (player, score):
                return jsonify({"error": "That run is already on the board."}), 409
            return jsonify(high_scores(connection)), 201
    except (sqlite3.Error, OSError):
        return _unavailable()


@click.command("leaderboard-remove")
@click.argument("player")
@with_appcontext
def remove_command(player):
    """Take every score under PLAYER's initials off the Asteroids board."""
    with database() as connection:
        count = connection.execute("DELETE FROM scores WHERE player = ?", (player.upper(),)).rowcount
    click.echo(f"Removed {count} score{'' if count == 1 else 's'} by {player.upper()}.")

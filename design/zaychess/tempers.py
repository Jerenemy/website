"""Checks the two moves on /zaychess's "One position, two tempers" board.

The rules are the app's (GameController.engineMoveAsync in https://github.com/Jerenemy/zaychess): the
engine names its move at depth 1; when that breaks the level's rule (0: no captures, 1: captures only),
every move that keeps it is tried at depth 2 and the best is played. The engine is the app's Serendipity.jar.

    pip install chess
    python design/zaychess/tempers.py <java 21> <path to a clone of zaychess>
"""
import subprocess
import sys

import chess

FEN = "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6"
engine = subprocess.Popen([sys.argv[1], "--add-modules=jdk.incubator.vector", "-cp", sys.argv[2] + "/Chess/engines/Serendipity.jar",
                           "org.shawn.games.Serendipity.UCI.UCI"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)


def ask(command, until):
    print(command, file=engine.stdin, flush=True)
    lines = []
    while not lines or not lines[-1].startswith(until):
        line = engine.stdout.readline()
        if not line:
            sys.exit("the engine stopped")
        lines.append(line.strip())
    return lines


def go(depth, move=""):
    """The engine's move, and its score for the side that just played `move`."""
    print(f"position fen {FEN}" + (f" moves {move}" if move else ""), file=engine.stdin, flush=True)
    lines, score = ask(f"go depth {depth}", "bestmove"), 0
    for words in (line.split() for line in lines):
        if "score" in words:
            kind, n = words[words.index("score") + 1], int(words[words.index("score") + 2])
            score = -n if kind == "cp" else (n - 30000 if n > 0 else 30000 + n)
    return lines[-1].split()[1], score


ask("uci", "uciok")
for option in ("Threads value 1", "Hash value 16"):
    print("setoption name", option, file=engine.stdin, flush=True)
ask("isready", "readyok")
board = chess.Board(FEN)
first = chess.Move.from_uci(go(1)[0])
played = {}
for level, takes in ((0, False), (1, True)):
    allowed = [m for m in board.legal_moves if board.is_capture(m) == takes]
    played[level] = board.san(first if board.is_capture(first) == takes else max(allowed, key=lambda m: go(2, m.uci())[1]))
engine.kill()
print("engine:", board.san(first), "levels:", played)
assert (board.san(first), played) == ("Nxf7", {0: "d3", 1: "Nxf7"})

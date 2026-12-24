"""Writes app/templates/works/zaychess/_search.html: the search drawn on /zaychess, playout by playout.

The search is ZayBot's own code, unmodified (alpha_zero/mcts.py and ChessAdapter from
https://github.com/Jerenemy/zaychess-engine). Its trained network is not in that repository, so a
stand-in judges the positions, and the page says so: the material balance over the 39 points a side
starts with, and the same prior for every move.

    pip install chess numpy typing_extensions
    python design/zaychess/search.py <path to a clone of zaychess-engine>
"""
import json
import sys
import types
from pathlib import Path

# The package imports torch for the network, which this does not use.
for name in ("torch", "torch.nn", "torch.nn.functional", "torch.utils", "torch.utils.data", "psutil"):
    sys.modules[name] = types.ModuleType(name)
torch = sys.modules["torch"]
torch.Tensor, torch.nn, torch.utils = object, sys.modules["torch.nn"], sys.modules["torch.utils"]
torch.nn.Module, torch.nn.functional = object, sys.modules["torch.nn.functional"]
sys.modules["torch.utils.data"].Dataset = object
sys.path.insert(0, sys.argv[1])

import chess
import numpy as np
from alpha_zero.chess_wrapper import Board
from alpha_zero.game_adapter import ChessAdapter
from alpha_zero.mcts import MCTS, Node

FEN = "r4r1k/1ppb2pp/p1nq3N/8/2Q5/1P6/P4PPP/4R1K1 w - - 0 1"
BEST = "c4g8"
PLAYOUTS = 2000
# Where the page may stop: close together at the start and where the search changes its mind.
FRAMES = [*range(0, 200, 10), *range(200, 1300, 50), *range(1300, 1500, 5), *range(1500, PLAYOUTS + 1, 25)]
VALUES = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}


class Material:
    def __init__(self, adapter):
        self.adapter = adapter

    def predict_value(self, state, board_to_tensor_fn=None):
        board = state.board
        value = sum(VALUES[p.piece_type] * (1 if p.color == board.turn else -1) for p in board.piece_map().values()) / 39
        moves = [self.adapter.encode_move(m.uci()) for m in board.legal_moves]
        policy = np.zeros(self.adapter.action_space_size)
        policy[[m for m in moves if m is not None]] = 1 / len(moves)
        return policy, value


adapter = ChessAdapter()
root = Node(Board(chess.Board(FEN)), "0000")
search = MCTS(root, Material(adapter), adapter)
visits = {}
for i in range(1, PLAYOUTS + 1):
    search.run(1)
    visits[i] = [child.visits for child in root.children]
moves = [child.associated_move for child in root.children]
visits[0] = [0] * len(moves)

# What the page says about this search.
board, line = chess.Board(FEN), chess.Board(FEN)
best = moves.index(BEST)
for san in ("Qg8+", "Rxg8", "Nf7#"):
    line.push_san(san)
assert line.is_checkmate()
assert visits[PLAYOUTS][best] == max(visits[PLAYOUTS])
assert visits[1336][best] == 3
lead = next(i for i in range(1000, PLAYOUTS + 1) if visits[i][best] == max(visits[i]))
print("Qg8+ leads from playout", lead)
print({board.san(chess.Move.from_uci(m)): v for m, v in sorted(zip(moves, visits[PLAYOUTS]), key=lambda x: -x[1])[:5]})

top = max(visits[PLAYOUTS])
lines = []
for uci, count in zip(moves, visits[PLAYOUTS]):
    x1, y1, x2, y2 = ord(uci[0]) - 96.5, 8.5 - int(uci[1]), ord(uci[2]) - 96.5, 8.5 - int(uci[3])
    mark = ' class="is-best"' if uci == BEST else ""
    lines.append(f'  <g data-move="{uci}"{mark} style="opacity:{(count / top) ** 0.5:.2f}">'
                 f'<path d="M{x1} {y1}L{x2} {y2}"/><circle cx="{x2}" cy="{y2}" r=".17"/></g>')
data = {"moves": moves, "playouts": FRAMES, "visits": [visits[i] for i in FRAMES]}
out = Path(__file__).resolve().parents[2] / "app/templates/works/zaychess/_search.html"
out.write_text("{#- Written by design/zaychess/search.py: do not edit. It shows the last playout until the page's script runs. -#}\n"
               '<svg class="zc-lines" viewBox="0 0 8 8" aria-hidden="true">\n' + "\n".join(lines) + "\n</svg>\n"
               '<script type="application/json" data-search>' + json.dumps(data, separators=(",", ":")) + "</script>\n")

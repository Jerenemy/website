"""Runs the PyGame game in a browser page. The game itself (asteroids.zip) is not edited: everything a
page does differently from a desktop is set up here, around it, before its main.py runs."""
import ast
import asyncio
import json
import sys
import time
from types import SimpleNamespace

import js
import pygame
from pyodide.ffi import create_proxy

SCORES = "assets/data/high_scores.json"
pygame.init()


# ---- The window. The game opens one at 80% of the display's size, so it is told of a display
# that makes the page exactly that.
def tell_size(width, height):
    pygame.display.Info = lambda: SimpleNamespace(current_w=-(-width * 5 // 4), current_h=-(-height * 5 // 4))


def resize(width, height):
    tell_size(width, height)
    pygame.display.set_mode((width, height))
    for module in list(sys.modules.values()):        # utils/constants.py measured the display once, at the start
        if hasattr(module, "X_SCRNSIZE") and module.__name__ != "graphics.display":     # its own: fit_words
            module.X_SCRNSIZE, module.Y_SCRNSIZE = width, height


# ---- The font. The game asks for "keyboard", which is a Mac's; anywhere else pygame would
# fall back to a heavy one. keyboard.ttf has the same shapes and spacing.
_SysFont = pygame.font.SysFont


def SysFont(name, size, *args, **kwargs):
    return pygame.font.Font("/web/keyboard.ttf", size) if name == "keyboard" else _SysFont(name, size, *args, **kwargs)


pygame.font.SysFont = SysFont


# ---- The words. The game sizes them by the window's height alone, and on a phone held upright that
# makes them wider than the screen. On a touch screen the page draws the menus, as buttons (index.html).
def fit_words():
    from graphics import display

    def to_ratio(value, scale=800):
        width, height = pygame.display.get_window_size()
        return int(value / scale * min(height, 0.8 * width))
    display.translate_to_ratio = to_ratio
    display.Y_SCRNSIZE = 800     # it scales places from 800 too, so a taller window pushed the top lines off it

    def unless_touch(draw):
        return lambda *args: None if playing.touch else draw(*args)
    for name in ("render_title_screen", "render_paused", "render_new_high_score", "render_game_over_menu"):
        setattr(display.Display, name, unless_touch(getattr(display.Display, name)))


# ---- The clock. pygame's own would block the page while it waits. This one keeps the same pace
# (the game moves by the frame, 50 a second) and gives the time in between back to the browser.
def screen_refresh():
    done = asyncio.get_running_loop().create_future()
    js.requestAnimationFrame(create_once(lambda _: done.done() or done.set_result(None)))
    return done


def create_once(function):
    def call(*args):
        proxy.destroy()
        function(*args)
    proxy = create_proxy(call)
    return proxy


class Clock:
    def __init__(self):
        self.due = time.perf_counter()

    async def tick(self, fps):
        self.due += 1 / fps
        if time.perf_counter() - self.due > 0.1:     # the tab slept: carry on from here, don't race to catch up
            self.due = time.perf_counter()
        while time.perf_counter() < self.due:
            await screen_refresh()


pygame.time.Clock = Clock


class Awaited(ast.NodeTransformer):
    """main.py as written, except that its clock.tick(FPS) is awaited."""

    def visit_FunctionDef(self, node):
        self.generic_visit(node)
        return ast.copy_location(ast.AsyncFunctionDef(**{k: getattr(node, k) for k in node._fields}), node)

    def visit_Call(self, node):
        self.generic_visit(node)
        return ast.copy_location(ast.Await(node), node) if ast.unparse(node.func) == "clock.tick" else node


# ---- Taps. The game looks at what is held down once a frame, and a tap on a phone can begin and end
# between two looks. A press counts as held for the frame it came in, however short it was.
_keys, _buttons, tapped = pygame.key.get_pressed, pygame.mouse.get_pressed, set()


class Held:
    def __init__(self, keys):
        self.keys = keys

    def __getitem__(self, key):
        return self.keys[key] or key in tapped


def note_taps():
    tapped.clear()
    for event in pygame.event.get((pygame.KEYDOWN, pygame.MOUSEBUTTONDOWN)):
        tapped.add(event.key if event.type == pygame.KEYDOWN else ("button", event.button))


pygame.key.get_pressed = lambda: Held(_keys())
pygame.mouse.get_pressed = lambda *args: tuple(down or ("button", i + 1) in tapped for i, down in enumerate(_buttons(*args)))


# ---- The high scores. The game reads and writes its own high_scores.json; the page fills that file
# with everyone's before the game opens it, and hears of each new one.
def fill_scores(text):
    with open(SCORES, "w") as file:
        file.write(text)


def update_scores(text):
    from engine import game_state
    game_state.high_scores_manager.high_scores = json.loads(text)


def attach():
    """Small hooks on the game's classes, once they are imported and before main() makes any."""
    from engine import game_state, high_scores_manager
    from entities import UserSpaceship
    GameState, Scores = game_state.GameState, high_scores_manager.HighScoresManager

    save = Scores.save_new_high_score
    def save_and_send(self, name, score, score_type):
        save(self, name, score, score_type)
        js.asteroids.save(name, playing.game.points, playing.game.current_level)
    Scores.save_new_high_score = save_and_send

    begin = GameState.__init__
    def begin_and_keep(self, *args, **kwargs):
        begin(self, *args, **kwargs)
        playing.game = self
    GameState.__init__ = begin_and_keep

    start = GameState.start_game
    def start_afresh(self):
        self.initials = []                           # or a second high score would keep the first one's
        start(self)
        js.asteroids.begin()
    GameState.start_game = start_afresh

    events = GameState.handle_events
    def events_and_tell(self):
        note_taps()
        events(self)
        if self.state != playing.state:
            playing.state = self.state
            js.asteroids.state(self.state, self.points, self.current_level)
    GameState.handle_events = events_and_tell

    GameState.toggle_fullscreen = lambda self: None  # F is the page's: only a key press may ask a browser for it

    accelerate = UserSpaceship.accelerate
    def accelerate_safely(self):
        try:
            accelerate(self)
        except ValueError:                           # asin of a hair over 1, from rounding: skip that frame's push
            pass
    UserSpaceship.accelerate = accelerate_safely


playing = SimpleNamespace(game=None, state=None, touch=False)


def pause():
    if playing.game:
        playing.game.pause_game()


# ---- What the page's own menus do.
def touch(on):
    playing.touch = on


def begin():
    if playing.game and playing.game.state in ("title_menu", "game_over_menu"):
        playing.game.start_game()


def resume():
    if playing.game:
        playing.game.resume_game()


def enter(initials):
    playing.game.initials = list(initials)


def load(width, height, scores):
    tell_size(width, height)
    if scores:
        fill_scores(scores)
    with open("main.py") as file:
        tree = ast.fix_missing_locations(Awaited().visit(ast.parse(file.read())))
    module = {"__name__": "main"}
    exec(compile(tree, "main.py", "exec"), module)
    attach()
    fit_words()
    return module["main"]


async def run(width, height, scores=None):
    main = load(width, height, scores)
    try:
        await main()
    except SystemExit:                               # Q
        pass

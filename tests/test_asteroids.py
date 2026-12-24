import json
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

from app import create_app
from app.blueprints.api import leaderboard

GAME = Path(__file__).resolve().parents[1] / "app" / "static" / "asteroids"


class AsteroidsTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only", ASTEROIDS_DATABASE_PATH=str(Path(folder.name) / "a.sqlite3"))
        self.client = self.app.test_client()

    def run_ticket(self, seconds=600):
        """A ticket for a run that began `seconds` ago."""
        now = leaderboard.time.time()
        with patch.object(leaderboard.time, "time", return_value=now - seconds):
            return self.client.post("/api/leaderboard/run").get_json()["run"]

    def submit(self, player="ABC", score=4000, level=3, run=None):
        return self.client.post("/api/leaderboard", json={"player": player, "score": score, "level": level, "run": run or self.run_ticket()})

    def board(self, kind="points"):
        rows = self.client.get("/api/leaderboard").get_json()[kind]
        return [(r["player"], r["score" if kind == "points" else "level"]) for r in rows]

    def test_the_board_starts_as_the_original_high_scores_file(self):
        with zipfile.ZipFile(GAME / "asteroids.zip") as game:
            original = json.loads(game.read("assets/data/high_scores.json"))
        self.assertEqual(dict(self.board()), original["points"])
        self.assertEqual(dict(self.board("level")), original["level"])
        self.assertEqual((self.board()[0], self.board("level")[0]), (("TOI", 3600), ("JTZ", 9)))

    def test_a_score_reaches_both_lists(self):
        answer = self.submit("ABC", 4000, 10)
        self.assertEqual(answer.status_code, 201)
        self.assertEqual(answer.get_json(), self.client.get("/api/leaderboard").get_json())
        self.assertEqual((self.board()[0], self.board("level")[0]), (("ABC", 4000), ("ABC", 10)))
        self.assertRegex(answer.get_json()["points"][0]["date"], r"^\d{4}-\d\d-\d\d$")

    def test_each_player_keeps_their_best_and_ties_go_to_the_first(self):
        for player, score in [("AAA", 5000), ("BBB", 9000), ("AAA", 7000), ("CCC", 9000), ("BBB", 100)]:
            self.assertEqual(self.submit(player, score).status_code, 201)
        self.assertEqual(self.board()[:4], [("BBB", 9000), ("CCC", 9000), ("AAA", 7000), ("TOI", 3600)])
        self.assertEqual(len(self.board()), 10)

    def test_a_ticket_works_once_and_a_retry_is_harmless(self):
        run = self.run_ticket()
        self.assertEqual(self.submit(run=run).status_code, 201)
        self.assertEqual(self.submit(run=run).status_code, 201)
        self.assertEqual(self.submit(run=run, score=9000).status_code, 409)
        self.assertEqual(self.board()[0], ("ABC", 4000))
        self.assertEqual(len([p for p, _ in self.board() if p == "ABC"]), 1)

    def test_scores_that_do_not_fit_the_run_are_refused(self):
        self.assertEqual(self.submit(run="made.up").status_code, 400)
        self.assertEqual(self.submit(run=self.run_ticket(2)).status_code, 400)               # 4,000 points in 2 s
        self.assertEqual(self.submit(score=100, level=9, run=self.run_ticket(60)).status_code, 400)  # level 9 takes 160 s
        self.assertEqual(self.submit(run=self.run_ticket(13 * 3600)).status_code, 400)
        for score, level in [(-10, 1), (15, 1), (True, 1), ("100", 1), (100, 0), (100, None), (1e3, 1)]:
            self.assertEqual(self.submit(score=score, level=level).status_code, 400, (score, level))
        self.assertEqual(self.client.post("/api/leaderboard", json=[1]).status_code, 422)
        self.assertEqual(self.board()[0], ("TOI", 3600))

    def test_initials_are_three_capital_letters(self):
        for player in ["", "ab", "abc", "ABCD", "A1B", "AB\n", "ÀBC", None, 3, "KKK"]:
            self.assertEqual(self.submit(player=player).status_code, 422, player)

    def test_the_game_can_read_the_board_from_its_own_address(self):
        for call in (self.client.get, self.client.options):
            self.assertEqual(call("/api/leaderboard").headers["Access-Control-Allow-Origin"], "*")
        self.assertNotIn("Access-Control-Allow-Origin", self.client.post("/api/contact", json={}).headers)

    def test_storage_failure_is_an_answer(self):
        self.app.config["ASTEROIDS_DATABASE_PATH"] = "/dev/null/a.sqlite3"
        self.assertEqual(self.client.get("/api/leaderboard").status_code, 503)

    def test_remove_command_lasts(self):
        result = self.app.test_cli_runner().invoke(args=["leaderboard-remove", "toi"])
        self.assertIn("Removed 1 score by TOI", result.output)
        self.assertEqual(self.board()[0], ("TNC", 2850))

    def test_the_pages_lead_to_the_game_and_its_files_are_here(self):
        self.assertIn('href="/game/play"', self.client.get("/game").get_data(as_text=True))
        self.assertEqual(self.client.get("/game/play").headers["Location"], "/static/asteroids/index.html")
        for name in ("index.html", "style.css", "player.js", "web.py", "asteroids.zip", "keyboard.ttf"):
            self.assertTrue((GAME / name).is_file(), name)

    def test_a_touch_screen_gets_controls_and_menus(self):
        page, script = (GAME / "index.html").read_text(), (GAME / "player.js").read_text()
        for key in ("ArrowLeft", "ArrowRight", "ArrowUp", "Space"):
            self.assertIn(f'data-key="{key}"', page)
        for state in ("title_menu", "paused", "game_over_menu", "new_high_score"):
            self.assertIn(f'data-for="{state}"', page)
        self.assertEqual(page.count('href="https://jeremyzay.com/game"'), 3)      # a way back from every menu but the initials
        # A run is timed from a new game, not from a resume, or a paused game's score would be refused.
        self.assertIn("begin() { run = ask('/run'", script)
        self.assertEqual(script.count("ask('/run'"), 1)


if __name__ == "__main__":
    unittest.main()

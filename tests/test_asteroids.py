import re
import tempfile
import unittest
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

    def submit(self, player="JTZ", score=3600, level=3, run=None):
        return self.client.post("/api/leaderboard", json={"player": player, "score": score, "level": level, "run": run or self.run_ticket()})

    def board(self):
        return [(r["player"], r["score"]) for r in self.client.get("/api/leaderboard").get_json()]

    def test_a_score_reaches_the_board(self):
        self.assertEqual(self.board(), [])
        answer = self.submit()
        self.assertEqual((answer.status_code, answer.get_json()["rank"]), (201, 1))
        row = self.client.get("/api/leaderboard").get_json()[0]
        self.assertEqual((row["player"], row["score"], row["level"]), ("JTZ", 3600, 3))
        self.assertRegex(row["date"], r"^\d{4}-\d\d-\d\d$")

    def test_each_player_keeps_their_best_and_ties_go_to_the_first(self):
        for player, score in [("AAA", 500), ("BBB", 900), ("AAA", 700), ("CCC", 900)]:
            self.assertEqual(self.submit(player, score).status_code, 201)
        self.assertEqual(self.board(), [("BBB", 900), ("CCC", 900), ("AAA", 700)])
        self.assertIsNone(self.submit("BBB", 100).get_json()["rank"])
        self.assertEqual(self.board()[0], ("BBB", 900))

    def test_the_board_holds_twenty(self):
        with self.app.app_context(), leaderboard.database() as connection:
            connection.executemany("INSERT INTO scores (run, player, score, level, created_at) VALUES (?, ?, ?, 1, '2026-01-01')",
                                   [(str(i), "A" + chr(65 + i) + "Z", 100 + 10 * i) for i in range(25)])
        self.assertEqual(len(self.board()), 20)
        self.assertIsNone(self.submit("LOW", 10).get_json()["rank"])

    def test_a_ticket_works_once_and_a_retry_is_harmless(self):
        run = self.run_ticket()
        self.assertEqual(self.submit(run=run).status_code, 201)
        self.assertEqual(self.submit(run=run).status_code, 201)
        self.assertEqual(self.submit(run=run, score=9000).status_code, 409)
        self.assertEqual(self.board(), [("JTZ", 3600)])

    def test_scores_that_do_not_fit_the_run_are_refused(self):
        self.assertEqual(self.submit(run="made.up").status_code, 400)
        self.assertEqual(self.submit(run=self.run_ticket(2)).status_code, 400)               # 3,600 points in 2 s
        self.assertEqual(self.submit(score=100, level=9, run=self.run_ticket(60)).status_code, 400)  # level 9 takes 160 s
        self.assertEqual(self.submit(run=self.run_ticket(13 * 3600)).status_code, 400)
        for score, level in [(-10, 1), (0, 1), (15, 1), (True, 1), ("100", 1), (100, 0), (100, None), (1e3, 1)]:
            self.assertEqual(self.submit(score=score, level=level).status_code, 400, (score, level))
        self.assertEqual(self.client.post("/api/leaderboard", json=[1]).status_code, 422)
        self.assertEqual(self.board(), [])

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

    def test_remove_command(self):
        self.submit("BAD"); self.submit("JTZ")
        result = self.app.test_cli_runner().invoke(args=["leaderboard-remove", "bad"])
        self.assertIn("Removed 1 score by BAD", result.output)
        self.assertEqual(self.board(), [("JTZ", 3600)])

    def test_the_pages_lead_to_the_game_and_its_files_are_here(self):
        self.assertIn('href="/game/play"', self.client.get("/game").get_data(as_text=True))
        self.assertEqual(self.client.get("/game/play").headers["Location"], "/static/asteroids/index.html")
        html = (GAME / "index.html").read_text()
        files = re.findall(r'(?:src|href)="([\w./-]+)"', html)
        for path in GAME.glob("*.js"):
            files += re.findall(r"from '\./([\w.]+)'", path.read_text())
        files += [f"sounds/{f}.wav" for f in ("fire", "bangLarge", "bangMedium", "bangSmall", "thrust1", "beat1", "beat2")]
        self.assertIn("main.js", files)
        for name in files:
            self.assertTrue((GAME / name).is_file(), name)


if __name__ == "__main__":
    unittest.main()

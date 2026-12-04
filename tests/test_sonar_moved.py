import unittest
from unittest import mock

import requests

from app import create_app
from app.blueprints import sonar_share


class FakeResponse:
    def raise_for_status(self):
        pass

    def json(self):
        return {"sources": ["story"], "periods": [
            {"days": days, "since": "2026-10-01", "totals": {"views": 4, "app": 1, "appstore": 1, "ctr": 0.5},
             "rows": [{"kind": "review", "source": "story", "views": 4, "app": 1, "appstore": 1, "ctr": 0.5}]}
            for days in (7, 30)
        ]}


USAGE_REPORT = {
    "days": 28,
    "since": "2026-11-08",
    "actives_7d": 4,
    "daily": [{"day": "2026-12-03", "installs": 2}, {"day": "2026-12-04", "installs": 3}, {"day": "2026-12-05", "installs": 4}],
    "events": [
        {"event": "screen.home", "total": 40, "installs": 4, "installs_7d": 4},
        {"event": "screen.discover", "total": 3, "installs": 1, "installs_7d": 1},
        {"event": "action.rate", "total": 6, "installs": 2, "installs_7d": 2},
    ],
    "weekly": [{"week": "2026-11-23", "actives": 0, "raters": 0}, {"week": "2026-11-30", "actives": 4, "raters": 1}],
}


class UsageResponse:
    def __init__(self, body):
        self.body = body

    def raise_for_status(self):
        pass

    def json(self):
        return self.body


def _by_url(usage_body):
    def get(url, **kwargs):
        return UsageResponse(usage_body) if url.endswith("/internal/usage") else FakeResponse()
    return get


class SonarMovedTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only", SONAR_STATS_TOKEN="secret")
        self.client = self.app.test_client()

    def test_old_links_redirect_for_good_and_keep_their_query(self):
        cases = {
            "/sonar": "https://sonar.show/",
            "/sonar/": "https://sonar.show/",
            "/sonar/support": "https://sonar.show/support",
            "/sonar/r/abc?s=story": "https://sonar.show/r/abc?s=story",
            "/sonar/u/maya/recap/2026": "https://sonar.show/u/maya/recap/2026",
            "/sonar/og/p/1.png": "https://sonar.show/og/p/1.png",
            "/sonar/badge/p/1.svg?theme=light": "https://sonar.show/badge/p/1.svg?theme=light",
        }
        for old, new in cases.items():
            response = self.client.get(old)
            self.assertEqual(response.status_code, 301, old)
            self.assertEqual(response.headers["Location"], new, old)

    def test_universal_links_file_stays_here_with_the_old_paths(self):
        for path in ("/.well-known/apple-app-site-association", "/apple-app-site-association"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.content_type, "application/json")
            details = response.json["applinks"]["details"][0]
            self.assertEqual(details["appIDs"], ["9A9HR6WT4K.com.jeremyzay.Sonar"])
            self.assertIn({"/": "/sonar/r/*"}, details["components"])

    def test_stats_page_needs_the_admin(self):
        response = self.client.get("/admin/sonar")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/admin/login", response.headers["Location"])

    def _admin_get(self):
        with self.client.session_transaction() as session:
            session["admin_authenticated"] = True
        return self.client.get("/admin/sonar")

    def test_stats_page_reads_the_sonar_site_with_the_token(self):
        with mock.patch.object(sonar_share.requests, "get", return_value=FakeResponse()) as get:
            response = self._admin_get()
        stats_call = get.call_args_list[0]
        self.assertEqual(stats_call.args[0], "http://127.0.0.1:8002/internal/stats")
        self.assertEqual(stats_call.kwargs["headers"]["Authorization"], "Bearer secret")
        self.assertTrue(all(call.kwargs["headers"]["Authorization"] == "Bearer secret" for call in get.call_args_list))
        html = response.get_data(as_text=True)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["Cache-Control"], "no-store")
        self.assertIn("Last 7 days", html)
        self.assertIn('<td data-label="Click-through">50.0%</td>', html)

    def test_stats_page_survives_the_sonar_site_being_down(self):
        with mock.patch.object(sonar_share.requests, "get", side_effect=requests.ConnectionError("down")):
            response = self._admin_get()
        self.assertEqual(response.status_code, 200)
        self.assertIn("couldn't be read", response.get_data(as_text=True))

    def test_usage_section_draws_the_report(self):
        with mock.patch.object(sonar_share.requests, "get", side_effect=_by_url({"status": "ok", "report": USAGE_REPORT})) as get:
            response = self._admin_get()
        urls = [call.args[0] for call in get.call_args_list]
        self.assertIn("http://127.0.0.1:8002/internal/usage", urls)
        html = response.get_data(as_text=True)
        self.assertEqual(response.status_code, 200)
        self.assertIn("App usage", html)
        self.assertIn('<td data-label="Screen" class="admin-table__lead">Home</td>', html)
        self.assertIn('<span style="width: 25.0%"></span></span>25%', html)  # Discover: 1 of 4
        self.assertIn('<td data-label="Action" class="admin-table__lead">Rated an episode</td>', html)
        self.assertIn("<dd>25%</dd>", html)  # rated this week: 1 of 4
        self.assertIn('data-tip="Dec 5: 4"', html)
        # A week with nobody active leaves a gap rather than a zero.
        self.assertIn("<td>– (0 of 0)</td>", html)

    def test_usage_section_explains_when_not_configured(self):
        with mock.patch.object(sonar_share.requests, "get", side_effect=_by_url({"status": "not_configured"})):
            html = self._admin_get().get_data(as_text=True)
        self.assertIn("SONAR_SUPABASE_SERVICE_KEY", html)

    def test_usage_section_survives_a_bad_answer(self):
        for body in ({"status": "unavailable"}, {"status": "ok", "report": {"days": 1}}, ["nope"]):
            with mock.patch.object(sonar_share.requests, "get", side_effect=_by_url(body)):
                response = self._admin_get()
            self.assertEqual(response.status_code, 200)
            self.assertIn("usage counts couldn't be read", response.get_data(as_text=True))


class UsageViewTests(unittest.TestCase):
    def test_line_scales_to_a_round_top(self):
        chart = sonar_share.usage._line([{"label": "a", "value": 3}, {"label": "b", "value": 7}], unit="")
        self.assertEqual(chart["top"], "10")
        self.assertEqual(chart["paths"], ["M0.0,111.6 L640.0,52.4"])

    def test_percent_line_never_tops_100(self):
        chart = sonar_share.usage._line([{"label": "a", "value": 100.0}], unit="%", ceiling=100)
        self.assertEqual(chart["top"], "100%")


if __name__ == "__main__":
    unittest.main()

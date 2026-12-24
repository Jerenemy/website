import unittest

from app import create_app


class ErrorPages(unittest.TestCase):
    def test_a_page_that_breaks_keeps_the_frame(self):
        app = create_app()
        app.add_url_rule("/_breaks", "breaks", lambda: 1 / 0)
        page = app.test_client().get("/_breaks")
        self.assertEqual(page.status_code, 500)
        self.assertIn("Something broke", page.get_data(as_text=True))
        self.assertIn("masthead", page.get_data(as_text=True))

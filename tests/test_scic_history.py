import re
import unittest

from app import create_app
from app.blueprints.scic import history


class HistoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = create_app()
        app.config.update(TESTING=True)
        cls.page = app.test_client().get('/scic')
        cls.people = {p['name']: p for p in history.tutors()}

    def test_every_semester_once_in_order(self):
        expected = []
        for year in range(2009, 2027):
            expected += [f'Spring {year}', f'Fall {year}']
        self.assertEqual(history.TERMS, expected[1:])

    def test_a_roster_has_names_and_links_or_neither(self):
        for term, links, names in history.ROSTERS:
            with self.subTest(term):
                self.assertEqual(bool(links), bool(names))
                listed = names.split(', ')
                self.assertEqual(len(listed), len(set(listed)))

    def test_every_class_year_belongs_to_a_tutor(self):
        # A misspelt name in a roster would split one person into two and leave a year unclaimed.
        self.assertEqual(set(history.YEARS) - set(self.people), set())

    def test_profiles_only_add_what_no_roster_shows(self):
        rosters = {term: names.split(', ') for term, _, names in history.ROSTERS}
        for name, first, last in history.TOLD:
            for term in history.TERMS[history.TERMS.index(first):history.TERMS.index(last) + 1]:
                self.assertNotIn(name, rosters[term])

    def test_runs(self):
        self.assertEqual(self.people['Francis Chien']['when'], 'Spring 2010 – Spring 2013')
        self.assertEqual([r['kind'] for r in self.people['Mansoor Alam']['runs']], ['seen', 'gap', 'seen'])
        self.assertEqual([r['kind'] for r in self.people['Ambrose Vannier']['runs']], ['told', 'seen'])
        self.assertEqual(self.people['Jeremy Zay']['when'], 'Fall 2025 – now')
        for p in self.people.values():
            self.assertEqual(sum(r['len'] for r in p['runs']), p['last'] - p['first'] + 1)

    def test_page_names_everyone_and_every_citation_resolves(self):
        self.assertEqual(self.page.status_code, 200)
        html = self.page.get_data(as_text=True)
        for name in self.people:
            self.assertIn(name, html)
        ids = set(re.findall(r'id="([^"]+)"', html))
        for target in re.findall(r'href="#([^"]+)"', html):
            self.assertIn(target, ids)

    def test_no_addresses_on_the_page(self):
        self.assertNotIn('@wes', self.page.get_data(as_text=True))


if __name__ == '__main__':
    unittest.main()

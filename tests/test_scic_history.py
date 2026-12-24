import re
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from markupsafe import escape
from PIL import Image

from app import create_app
from app.blueprints import scic
from app.blueprints.scic import history, people, pictures


class HistoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = create_app()
        app.config.update(TESTING=True)
        with mock.patch.object(scic, 'people_shown', return_value=True):
            cls.page = app.test_client().get('/scic')
        cls.public = [app.test_client().get(path) for path in ('/scic', '/scic/reviews', '/scic/clash', '/sitemap.xml')]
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

    def test_handover_runs_from_the_first_roster_to_me_without_a_break(self):
        chain = history.handover(history.tutors())
        self.assertIn(history.TERMS[0], self.people[chain[0][0]]['terms'])
        self.assertEqual(chain[-1][0], 'Jeremy Zay')
        for (before, _), (after, term) in zip(chain, chain[1:]):
            shared = set(self.people[before]['at']) & set(self.people[after]['at'])
            self.assertEqual(term, history.TERMS[max(shared)])

    def test_everyone_an_event_names_can_be_drawn(self):
        everyone = history.everyone(history.tutors())
        for *_, names in history.EVENTS:
            for name in names:
                self.assertIn(name, everyone)
        self.assertEqual(set(history.ROLES) & set(self.people), set())
        self.assertEqual(set(history.JOBS) - set(self.people), set())

    def test_nobody_is_on_the_page_twice(self):
        html = self.page.get_data(as_text=True)
        for name in [*self.people, *history.ROLES]:
            self.assertEqual(html.count(f'<span class="person__name">{name}</span>'), 1, name)

    def test_every_event_rests_on_a_source_the_page_lists(self):
        used = {key for _, _, _, keys, _ in history.EVENTS for key in keys}
        self.assertEqual(used - set(history.SOURCES), set())

    def test_a_year_holds_whoever_was_here_in_its_spring_or_fall(self):
        self.assertEqual(self.people['Jeremy Zay']['years'], ['2025', '2026'])
        self.assertEqual(self.people['Mansoor Alam']['years'][0], str(self.people['Mansoor Alam']['since']))

    def test_links_belong_to_someone_and_one_line_removes_them(self):
        everyone = history.everyone(history.tutors())
        self.assertEqual(set(people.LINKS) - set(everyone), set())
        html = self.page.get_data(as_text=True)
        for name, addresses in people.LINKS.items():
            for href in addresses.split():
                self.assertRegex(href, r'^https?://[^/]+(/|$)')
                self.assertIn(f'href="{escape(href)}"', html)
        fewer = {name: links for name, links in people.LINKS.items() if name != 'Sam Ephron'}
        with mock.patch.object(people, 'LINKS', fewer), mock.patch.object(scic, 'people_shown', return_value=True):
            html = create_app().test_client().get('/scic').get_data(as_text=True)
        self.assertNotIn('/in/sam-ephron', html)
        self.assertIn('Sam Ephron', html)

    def test_the_public_pages_name_nobody_but_me(self):
        for page in self.public:
            self.assertEqual(page.status_code, 200)
            html = page.get_data(as_text=True)
            for name in {*self.people, *history.ROLES} - {'Jeremy Zay'}:
                self.assertNotIn(name, html)
                self.assertNotRegex(html, rf'\b{re.escape(name.split()[-1])}\b')
            for links in people.LINKS.items():
                if links[0] != 'Jeremy Zay':
                    for href in links[1].split():
                        self.assertNotIn(href, html)
            for _, rosters, _ in history.ROSTERS:
                for href in rosters:
                    self.assertNotIn(str(escape(href)), html)

    def test_no_addresses_on_the_page(self):
        self.assertNotIn('@wes', self.page.get_data(as_text=True))


class PictureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.app.config.update(TESTING=True)

    def html(self):
        with mock.patch.object(scic, 'people_shown', return_value=True):
            return self.app.test_client().get('/scic').get_data(as_text=True)

    def test_every_picture_is_there_described_and_credited(self):
        html = self.html()
        for p in pictures.FOUND + pictures.PHOTOS:
            with self.subTest(p['file']):
                self.assertTrue((pictures.FOLDER / p['file']).is_file())
                self.assertTrue(p['alt'])
                self.assertIn(f"/static/img/scic/{p['file']}", html)
        for p in pictures.FOUND:
            self.assertIn(escape(p['credit']['href']), html)
        for img in re.findall(r'<img[^>]+>', html):
            self.assertRegex(img, r'width="\d+" height="\d+"')

    def test_the_folder_is_light_and_carries_no_metadata(self):
        # A phone's photo is megabytes and holds the place it was taken: `flask scic photo` fixes both.
        for path in pictures.FOLDER.iterdir():
            with self.subTest(path.name), Image.open(path) as image:
                self.assertLess(path.stat().st_size, pictures.MAX_BYTES)
                self.assertEqual(dict(image.getexif()), {})

    def test_every_picture_has_its_year(self):
        shown = [p['file'] for pictures_ in pictures.beside(history.EVENTS) for p in pictures_]
        self.assertEqual(sorted(shown), sorted(p['file'] for p in pictures.FOUND))

    def test_street_views_belong_to_an_event_and_load_nothing_unasked(self):
        years = {title: year for year, title, *_ in history.EVENTS}
        for title, view in pictures.VIEWS.items():
            self.assertTrue(view['day'].endswith(years[title]))
        html = self.html()
        self.assertNotIn('<iframe', html)
        self.assertEqual(html.count('data-view="https://www.google.com/maps/embed?'), len(pictures.VIEWS))

    def test_the_photo_slot(self):
        self.assertNotIn('id="photos"', self.html())
        with tempfile.TemporaryDirectory() as folder, mock.patch.object(pictures, 'FOLDER', Path(folder)):
            source = Path(folder) / 'phone.jpg'
            exif = Image.Exif()
            exif[274], exif[34853] = 6, {1: 'N'}  # on its side, with a position
            Image.new('RGB', (3000, 2000)).save(source, exif=exif)
            result = self.app.test_cli_runner().invoke(args=['scic', 'photo', str(source), 'desk'])
            self.assertIn("photo('desk.webp'", result.output)
            with Image.open(Path(folder) / 'desk.webp') as image:
                self.assertEqual(image.size, (1067, 1600))
                self.assertEqual(dict(image.getexif()), {})
            mine = [pictures.photo('desk.webp', 'My desk'), pictures.photo('missing.webp', 'Nothing')]
            with mock.patch.object(pictures, 'PHOTOS', mine):
                html = self.html()
                self.assertIn('id="photos"', html)
                self.assertIn('alt="My desk" width="1067" height="1600"', html)
                self.assertNotIn('missing.webp', html)
            with mock.patch.object(pictures, 'PHOTOS', [pictures.photo('desk.webp', 'My desk', year='2025')]):
                self.assertNotIn('id="photos"', self.html())
                self.assertEqual(pictures.beside(history.EVENTS)[-1][0]['alt'], 'My desk')


if __name__ == '__main__':
    unittest.main()

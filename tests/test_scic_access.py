import re
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from app import create_app
from app.blueprints.scic import access, history

ME, STRANGER = 'tutor@wesleyan.edu', 'someone@wesleyan.edu'
NAME = 'Justin Bours'


class AccessTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.app = create_app()
        self.app.config.update(TESTING=True, SCIC_ACCESS_DATABASE_PATH=str(Path(folder.name) / 'a.sqlite3'))
        with self.app.app_context():
            access.allow(ME)
        self.sent = []
        patch = mock.patch.object(access, 'send', lambda email, code: self.sent.append((email, code)))
        patch.start()
        self.addCleanup(patch.stop)
        self.browser = self.app.test_client()

    def post(self, path, browser=None, **form):
        browser = browser or self.browser
        browser.get('/scic')
        with browser.session_transaction() as session:
            form['csrf_token'] = session['csrf_token']
        return browser.post(path, data=form, follow_redirects=True)

    def sees(self, browser=None):
        page = (browser or self.browser).get('/scic')
        self.assertEqual(page.headers['Cache-Control'], 'no-store')
        return NAME in page.get_data(as_text=True)

    def test_a_listed_address_gets_in_with_its_code(self):
        self.assertFalse(self.sees())
        self.post('/scic/code', email=' Tutor@Wesleyan.edu ')
        (email, code), = self.sent
        self.assertEqual(email, ME)
        self.assertFalse(self.sees())
        self.assertIn(NAME, self.post('/scic/enter', code=f'{code[:3]} {code[3:]}').get_data(as_text=True))
        self.assertTrue(self.sees())
        self.assertFalse(self.sees(self.app.test_client()))
        self.post('/scic/leave')
        self.assertFalse(self.sees())
        self.post('/scic/code', email=ME)
        self.post('/scic/enter', code=code)  # a code works once
        self.assertFalse(self.sees())

    def test_a_stranger_is_told_the_same_and_sent_nothing(self):
        pages = []
        for email in (ME, STRANGER):
            browser = self.app.test_client()
            text = self.post('/scic/code', browser, email=email).get_data(as_text=True)
            wrong = self.post('/scic/enter', browser, code='not it')
            pages.append([re.sub(r'value="[^"]+"', '', t).replace(email, '') for t in (text, wrong.get_data(as_text=True))])
            self.assertFalse(self.sees(browser))
        self.assertEqual(*pages)
        self.assertEqual([email for email, _ in self.sent], [ME])

    def test_only_wesleyan_addresses(self):
        for email in ('a@gmail.com', 'a@notwesleyan.edu', 'a@wesleyan.edu.evil.com', 'a@wesleyan.edu\nb@evil.com', ''):
            self.assertEqual(self.post('/scic/code', email=email).status_code, 400, email)
        self.assertEqual(self.sent, [])

    def test_a_code_runs_out_by_time_and_by_tries(self):
        self.post('/scic/code', email=ME)
        code = self.sent[-1][1]
        with mock.patch.object(access.time, 'time', return_value=access.time.time() + access.CODE_LIFE + 1):
            self.post('/scic/enter', code=code)
            self.assertFalse(self.sees())
        for _ in range(access.TRIES):
            self.post('/scic/enter', code='1' if code != '1' else '2')
        self.post('/scic/enter', code=code)
        self.assertFalse(self.sees())

    def test_codes_and_guesses_are_limited(self):
        for _ in range(access.PER_ADDRESS + 2):
            last = self.post('/scic/code', email=ME)
        self.assertEqual(last.status_code, 400)
        self.assertEqual(len(self.sent), access.PER_ADDRESS)
        with mock.patch.object(access, 'GUESSES', 1):
            self.post('/scic/enter', code='1')
            self.assertIn('Too many tries', self.post('/scic/enter', code=self.sent[-1][1]).get_data(as_text=True))

    def test_taking_an_address_off_ends_it_at_once(self):
        self.post('/scic/code', email=ME)
        self.post('/scic/enter', code=self.sent[-1][1])
        self.assertTrue(self.sees())
        with self.app.app_context():
            access.disallow(ME)
        self.assertFalse(self.sees())

    def test_a_month_later_it_asks_again(self):
        self.post('/scic/code', email=ME)
        self.post('/scic/enter', code=self.sent[-1][1])
        with mock.patch.object(access.time, 'time', return_value=access.time.time() + access.STAY + 1):
            self.assertFalse(self.sees())

    def test_forms_need_their_token(self):
        for path in ('/scic/code', '/scic/enter', '/scic/leave'):
            self.assertEqual(self.browser.post(path, data={'email': ME}).status_code, 400)
        self.assertEqual(self.sent, [])

    def test_the_list_is_mine_to_keep(self):
        self.assertEqual(self.browser.get('/admin/scic').status_code, 302)
        self.assertEqual(self.browser.post('/admin/scic/allow', data={'emails': STRANGER}).status_code, 302)
        with self.browser.session_transaction() as session:
            session['admin_authenticated'] = True
        page = self.post('/admin/scic/allow', emails=f'Some One <{STRANGER}>; {ME}, x@gmail.com').get_data(as_text=True)
        self.assertIn('Added 1.', page)
        self.assertIn('x@gmail.com', page)
        self.assertIn(STRANGER, page)
        self.assertTrue(self.sees())  # I see them signed in to the admin
        self.assertNotIn(STRANGER, self.post('/admin/scic/disallow', email=STRANGER).get_data(as_text=True).split('<tbody>')[1])

    def test_the_message_and_nothing_kept_in_the_clear(self):
        self.post('/scic/code', email=ME)
        stored = Path(self.app.config['SCIC_ACCESS_DATABASE_PATH']).read_bytes()
        self.assertNotIn(self.sent[-1][1].encode(), stored)


class MessageTest(unittest.TestCase):
    def test_the_code_is_mailed(self):
        app = create_app()
        app.config.update(TESTING=True, MAIL_DEFAULT_SENDER='me@example.com')
        with app.app_context(), mock.patch.object(access.mail, 'send') as sending, \
                mock.patch.object(access.threading, 'Thread', lambda target, daemon: mock.Mock(start=target)):
            access.send(ME, '012345')
        message = sending.call_args[0][0]
        self.assertEqual(message.recipients, [ME])
        self.assertIn('012345', message.body)
        self.assertNotIn(NAME, message.body)


if __name__ == '__main__':
    unittest.main()

"""Who may see the SCIC's people on /scic: whoever proves an address on my list with a code.

The list is kept at /admin/scic, in SQLite under instance/ (SCIC_ACCESS_DATABASE_PATH) and never in
this public repo. Someone gives their Wesleyan address on /scic, a six-digit code goes to it, and the
right code lets that browser see everyone for up to 30 days. Taking an address off the list ends it at once.

The page answers the same whether or not an address is on the list, so it cannot be used to find out
who is: a stranger's address gets a code too, one that is never sent. Codes are kept only as
hashes, last ten minutes and allow five tries."""
import hashlib
import hmac
import re
import secrets
import sqlite3
import threading
import time
from contextlib import contextmanager
from pathlib import Path

from flask import current_app, session
from flask_mail import Message

from ...extensions import mail

CODE_LIFE, TRIES = 10 * 60, 5
STAY = 30 * 24 * 3600
HOUR, DAY = 3600, 24 * 3600
PER_ADDRESS, PER_VISITOR, PER_DAY = 3, 6, 150  # codes: an hour, an hour, and for everyone in a day
GUESSES = 20  # wrong codes one visitor may enter in an hour, over all addresses
WESLEYAN = re.compile(r'[a-z0-9._%+\-]+@(?:[a-z0-9\-]+\.)*wesleyan\.edu')


class AccessError(ValueError):
    """Why not, in words for the visitor."""


@contextmanager
def database():
    path = Path(current_app.config['SCIC_ACCESS_DATABASE_PATH'])
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path, timeout=10, isolation_level=None)
    connection.row_factory = sqlite3.Row
    try:
        path.chmod(0o600)
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS allowed (email TEXT PRIMARY KEY, added_at REAL NOT NULL);
            CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY, hash TEXT NOT NULL, expires REAL NOT NULL,
                                              tries INTEGER NOT NULL DEFAULT 0);
            CREATE TABLE IF NOT EXISTS log (kind TEXT NOT NULL, who TEXT NOT NULL, at REAL NOT NULL);""")
        connection.execute('BEGIN IMMEDIATE')  # a check and what it allows are one step, whoever else is asking
        yield connection
        connection.execute('COMMIT')
    finally:
        connection.close()


def address(text):
    """TEXT as an address the list can hold, or None when it is not a Wesleyan one."""
    text = (text or '').strip().lower()
    return text if len(text) <= 120 and WESLEYAN.fullmatch(text) else None


def _hash(*parts):
    key = current_app.config['SECRET_KEY'].encode()
    return hmac.new(key, '\n'.join(('scic', *parts)).encode(), hashlib.sha256).hexdigest()


def _count(db, kind, who, since):
    return db.execute('SELECT COUNT(*) FROM log WHERE kind=? AND who=? AND at>?', (kind, who, since)).fetchone()[0]


def ask(text, visitor):
    """Send a code to the address TEXT, if it is on the list. Says nothing about whether it was."""
    email = address(text)
    if not email:
        raise AccessError('Use your Wesleyan address, the one ending in wesleyan.edu.')
    now, code, visitor = time.time(), f'{secrets.randbelow(10**6):06}', _hash('visitor', visitor)
    with database() as db:
        db.execute('DELETE FROM log WHERE at<?', (now - DAY,))
        db.execute('DELETE FROM codes WHERE expires<?', (now,))
        if _count(db, 'address', _hash('address', email), now - HOUR) >= PER_ADDRESS or \
                _count(db, 'visitor', visitor, now - HOUR) >= PER_VISITOR:
            raise AccessError('That is a lot of codes. Try again in an hour.')
        listed = db.execute('SELECT 1 FROM allowed WHERE email=?', (email,)).fetchone()
        if listed and _count(db, 'sent', '', now - DAY) >= PER_DAY:
            current_app.logger.error('SCIC: the daily limit of codes is reached')
            listed = None
        db.executemany('INSERT INTO log VALUES (?,?,?)',
                       [('address', _hash('address', email), now), ('visitor', visitor, now)] + ([('sent', '', now)] if listed else []))
        # A stranger's code is hashed from more than the code, so that no guess can be right.
        kept = _hash('code', email, code) if listed else _hash('nobody', secrets.token_hex())
        db.execute('INSERT OR REPLACE INTO codes VALUES (?,?,?,0)', (email, kept, now + CODE_LIFE))
    session['scic_asked'] = email
    if listed:
        send(email, code)


def send(email, code):
    """Mail the code from a thread: waiting for the mail server would tell a listed address from another."""
    app = current_app._get_current_object()
    message = Message(subject=f'{code} is your code for the SCIC page', recipients=[email],
                      sender=app.config.get('MAIL_DEFAULT_SENDER') or app.config.get('MAIL_USERNAME'),
                      body=f'Your code for jeremyzay.com/scic is {code}. It works for ten minutes.\n\n'
                           "If you didn't ask for it, you can ignore this.\n")

    def deliver():
        with app.app_context():
            try:
                mail.send(message)
            except Exception:
                app.logger.exception('SCIC: a code could not be sent')
    threading.Thread(target=deliver, daemon=True).start()


def enter(code, visitor):
    """Let this browser in if CODE is the one sent to the address it gave."""
    email, now, visitor = session.get('scic_asked'), time.time(), _hash('visitor', visitor)
    code = re.sub(r'\D', '', code or '')
    if not email:
        raise AccessError('Start again with your address.')
    right = False
    with database() as db:
        if _count(db, 'guess', visitor, now - HOUR) >= GUESSES:
            raise AccessError('Too many tries. Try again in an hour.')
        row = db.execute('SELECT * FROM codes WHERE email=? AND expires>? AND tries<?', (email, now, TRIES)).fetchone()
        right = bool(row) and hmac.compare_digest(row['hash'], _hash('code', email, code)) and bool(
            db.execute('SELECT 1 FROM allowed WHERE email=?', (email,)).fetchone())
        if right:
            db.execute('DELETE FROM codes WHERE email=?', (email,))
        else:
            db.execute('UPDATE codes SET tries=tries+1 WHERE email=?', (email,))
            db.execute('INSERT INTO log VALUES (?,?,?)', ('guess', visitor, now))
    if not right:
        raise AccessError('That code did not work. Check it, or ask for a new one.')
    session.pop('scic_asked', None)
    session['scic_viewer'], session['scic_since'] = email, now


def leave():
    for key in ('scic_asked', 'scic_viewer', 'scic_since'):
        session.pop(key, None)


def viewer():
    """The listed address this browser proved, or None. Asked afresh each time, so removal is immediate."""
    email = session.get('scic_viewer')
    if not email or time.time() - session.get('scic_since', 0) > STAY:
        return None
    try:
        with database() as db:
            return email if db.execute('SELECT 1 FROM allowed WHERE email=?', (email,)).fetchone() else None
    except (sqlite3.Error, OSError):
        current_app.logger.exception('SCIC access storage unavailable')
        return None


def allowed():
    with database() as db:
        return [row['email'] for row in db.execute('SELECT email FROM allowed ORDER BY email')]


def allow(text):
    """Add every address in TEXT, however they are separated. Gives (how many are new, what was not one)."""
    words = [w.strip('<>,;"\'()') for w in re.split(r'[\s,;]+', text or '') if '@' in w]
    good, bad = {address(w) for w in words} - {None}, [w for w in words if not address(w)]
    with database() as db:
        before = db.total_changes
        db.executemany('INSERT OR IGNORE INTO allowed VALUES (?,?)', [(email, time.time()) for email in sorted(good)])
        return db.total_changes - before, bad


def disallow(email):
    with database() as db:
        db.execute('DELETE FROM codes WHERE email=?', (email,))
        return db.execute('DELETE FROM allowed WHERE email=?', (email,)).rowcount

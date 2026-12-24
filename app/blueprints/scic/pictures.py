"""The pictures on /scic: what each shows, who made it, and where it stands.

TO ADD A PHOTO OF YOUR OWN, two steps:

1. Put it in app/static/img/scic/. This shrinks it, strips what a phone hides in it (the GPS
   position too), and prints the line for step 2:

       flask --app app scic photo ~/Downloads/IMG_1234.jpg desk

2. Add that line to PHOTOS below, with your own words:

       photo('desk.webp', 'What the picture shows, for someone who cannot see it.', 'A caption.'),

It then appears under "Photos", in the order listed. Give it year='2025' (any year in
history.EVENTS) and it stands beside that year in the history instead. While PHOTOS is empty, and
for any line whose file is missing, the page shows nothing. Ask people before you post their faces.

The pictures with a credit are not mine. Each shows the very thing its year is about, and is there
under an open licence, or is a small screenshot of an archived page of the SCIC's site, and says so
beside itself. Wesleyan's own photographs, and pictures of people taken by others, stay off the page
without permission. VIEWS are Google's: they may be embedded or linked, never saved and republished."""
from functools import lru_cache
from pathlib import Path

from PIL import Image

FOLDER = Path(__file__).resolve().parents[2] / 'static' / 'img' / 'scic'
MAX_SIDE, MAX_BYTES = 1600, 500_000


def photo(file, alt, caption='', year=None, credit=None):
    return {'file': file, 'alt': alt, 'caption': caption, 'year': year, 'credit': credit}


PHOTOS = [
]

# ---------------------------------------------------------------- not mine

def _wiki(page, day):
    """Wesleyan's HPC wiki, whose every page says its content is CC BY-SA 4.0 unless noted."""
    return {'by': f'Wesleyan’s HPC wiki, {day}', 'href': f'https://dokuwiki.wesleyan.edu/doku.php?id=cluster:{page}',
            'licence': ('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/')}


def _archived(stamp, page, day):
    return {'by': f'Wesleyan University, archived {day}', 'href': f'https://web.archive.org/web/{stamp}/{page}',
            'licence': None}


ARRIVAL = _wiki(22, 'February 1, 2007')

# Each stands beside its year in the history. The quoted captions are the wiki's own.
FOUND = [
    photo('racks-empty.webp',
          'A tall black computer rack with its door open and nothing inside. A gloved hand holds the door.',
          '“it’s empty?”', year='2007', credit=ARRIVAL),
    photo('racks-wrapped.webp',
          'A rack on a wooden pallet, wrapped in plastic with foam at its corners.',
          '“yea, not empty! but it sure looks like an IBM”', year='2007', credit=ARRIVAL),
    photo('racks-force.webp',
          'The back of a full rack: rows of machines joined by bundles of blue and orange cable.',
          '“the force”, its network cables', year='2007', credit=ARRIVAL),
    photo('site-2009.webp',
          'An old web page headed “Scientific Computing and Informatics Center” under a banner of overlapping red, blue, '
          'yellow and green charts. A table lists tutoring hours for every day but Saturday.',
          'The tutoring page that September. The banner is made of charts from the cluster: pending jobs, load, memory.',
          year='2009',
          credit=_archived('20090926164550', 'http://www.wesleyan.edu/scic/services/tutoring.html', 'September 26, 2009')),
    photo('jobs-2010.webp',
          'A line chart from August 25, 2009 to April 26, 2010. The green line of running jobs often nears a limit of 288. '
          'The red line of waiting jobs spikes, most of all near the end.',
          'The cluster in the months before the grant. Green is jobs running, red is jobs waiting, and the line at 288 is full.',
          year='2010', credit=_wiki(85, '2010')),
]


# ---------------------------------------------------------------- the street outside

def _view(day, pano, at, heading):
    """A dated Street View panorama: Google's own embed of it, and the link to the same one."""
    lat, lng = at
    return {'day': day,
            'embed': f'https://www.google.com/maps/embed?pb=!4v1!6m8!1m7!1s{pano}!2m2!1d{lat}!2d{lng}!3f{heading}!4f5!5f0.8',
            'href': f'https://www.google.com/maps/@?api=1&map_action=pano&pano={pano}&viewpoint={lat},{lng}&heading={heading}'}


# Exley's front walk, from Church Street, by the title of the event it stands beside. The dates are
# Google's own for each panorama. There is none for 2006, 2008, 2009, 2010, 2015 or 2025.
VIEWS = {
    'The proposal': _view('August 2007', 'tPOUpGX0Pc0SB9gUzNyFGQ', (41.5537747, -72.6574998), 150),
    'Twelve tutors at once': _view('October 2016', 'XnO0Fl6UjtQaA7ltd7NGEw', (41.5537739, -72.6574617), 150),
    'Under the QAC': _view('October 2020', 'DFoYe1zbqBGZfp0lNFbhyg', (41.5537782, -72.6574680), 150),
}


# ---------------------------------------------------------------- laying them out

@lru_cache(maxsize=64)
def _size(path, modified):
    """The picture's width and height as it is shown (a phone may store it on its side)."""
    with Image.open(path) as image:
        width, height = image.size
        return (height, width) if image.getexif().get(274, 1) >= 5 else (width, height)


def ready(pictures):
    """The pictures whose files are here, with the size the page keeps for each before it loads."""
    found = []
    for picture in pictures:
        path = FOLDER / picture['file']
        if path.is_file():
            width, height = _size(path, path.stat().st_mtime)
            found.append({**picture, 'width': width, 'height': height})
    return found


def beside(events):
    """The pictures for each event, in order. Two events in one year: the first has the pictures."""
    waiting = {}
    for picture in ready(PHOTOS) + ready(FOUND):
        waiting.setdefault(picture['year'], []).append(picture)
    return [waiting.pop(event[0], []) for event in events]


def album(events):
    """My own photos that belong to no year in the history."""
    years = {event[0] for event in events}
    return [picture for picture in ready(PHOTOS) if picture['year'] not in years]


def add(source, name):
    """Copy a photo into the folder, upright, small enough for the page and without its metadata."""
    from PIL import ImageOps
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image).convert('RGB')
    image.thumbnail((MAX_SIDE, MAX_SIDE))
    target = FOLDER / f'{name}.webp'
    if target.exists():
        raise FileExistsError(target)
    image.save(target, quality=78, method=6)
    return target

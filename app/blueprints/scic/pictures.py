"""The pictures on /scic: what each shows, who made it, and where it stands.

TO ADD A PHOTO OF YOUR OWN, two steps:

1. Put it in app/static/img/scic/. This shrinks it, strips what a phone hides in it (the GPS
   position too), and prints the line for step 2:

       flask --app app scic photo ~/Downloads/IMG_1234.jpg desk

2. Add that line to PHOTOS below, with your own words:

       photo('desk.webp', 'What the picture shows, for someone who cannot see it.', 'A caption.'),

It then appears under "Photos", in the order listed. Give it year='2025' (any year in
history.EVENTS) and it stands beside that year in the history instead. A photo of the room itself
belongs at the end of WALK, the walk into the building that opens the page: add its line there and
it becomes the last stop. While PHOTOS is empty, and for any line whose file is missing, the page
shows nothing. Ask people before you post their faces.

The pictures with a credit are not mine. Each is there under an open licence, or is a small
screenshot of an archived page of the SCIC's site, and says so beside itself. Wesleyan's own
photographs, and pictures of people taken by others, stay off the page without permission."""
from functools import lru_cache
from pathlib import Path

from PIL import Image

FOLDER = Path(__file__).resolve().parents[2] / 'static' / 'img' / 'scic'
MAX_SIDE, MAX_BYTES = 1600, 500_000


def photo(file, alt, caption='', year=None, credit=None, door=(50, 50, 4)):
    """door, in WALK only: where in this picture the next one lies (across and down, in percent) and
    how many times closer you must come before it fills the frame."""
    return {'file': file, 'alt': alt, 'caption': caption, 'year': year, 'credit': credit, 'door': door}


PHOTOS = [
]

# ---------------------------------------------------------------- not mine

BY_SA = ('CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/')


def _mabel(page, cropped=True):
    """Joe Mabel's photographs of Exley, on Wikimedia Commons. The licence asks for all of this."""
    return {'by': 'Joe Mabel, March 2012', 'href': f'https://commons.wikimedia.org/wiki/File:Wesleyan_University_-_{page}.jpg',
            'licence': BY_SA, 'cropped': cropped}


def _archived(stamp, page, day):
    return {'by': f'Wesleyan University, archived {day}', 'href': f'https://web.archive.org/web/{stamp}/{page}',
            'licence': None, 'cropped': False}


# The way in, in order: each picture is found inside the one before it, and grows out of it as the
# page is scrolled. The slabs on the wall in the hall are the very ones in the picture after it, so
# their places are measured to line up.
WALK = [
    photo('exley-green.webp',
          'Exley Science Center, a long brown concrete building, seen across a wet lawn through trees just coming into '
          'leaf. There is a lamppost, a path and an empty bench in front.',
          'Exley Science Center on a wet day in March. The SCIC is in room 105.',
          credit=_mabel('Exley_Science_Center_02', cropped=False), door=(61.5, 70, 5)),
    photo('exley-inside.webp',
          'A wide hallway with a polished stone floor and rows of round ceiling lights. Slabs of brown rock hang on a '
          'yellow wall, and someone with a backpack walks toward the science library.',
          'Inside Exley, between Tishler Lecture Hall and the science library.',
          credit=_mabel('Exley_Science_Center_interior_01'), door=(36, 56.7, 5.2)),
    photo('exley-footprints.webp',
          'Three slabs of brown rock on a yellow wall. The biggest holds a footprint with four toes, and a sign above '
          'them is headed “When Giants Roamed The Earth.”',
          'The slabs on that wall are dinosaur footprints. Most came from the brownstone quarries across the '
          'Connecticut River in Portland.',
          credit=_mabel('Exley_Science_Center_fossils_01', cropped=False)),
]

# Each stands beside its year in the history, and beside the years after it up to the next picture.
FOUND = [
    photo('exley-hill.webp',
          'Exley from the foot of a grassy hill in the rain. Two people with umbrellas walk up the road toward it.',
          'Exley from down the hill.', year='2006', credit=_mabel('Exley_Science_Center_01')),
    photo('site-2009.webp',
          'An old web page headed “Scientific Computing and Informatics Center” under a banner of overlapping red, blue, '
          'yellow and green charts. A table lists tutoring hours for every day but Saturday.',
          'The tutoring page in September 2009. The banner is made of charts from the cluster: pending jobs, load, memory.',
          year='2009',
          credit=_archived('20090926164550', 'http://www.wesleyan.edu/scic/services/tutoring.html', 'September 26, 2009')),
    photo('site-2015.webp',
          'The SCIC’s home page with a black and red Wesleyan header, the same banner of charts, and a paragraph '
          'about what the center is for.',
          'The home page in March 2015. Its list of who might want a tutor includes anyone “Lost in a sea of data.”',
          year='2015', credit=_archived('20150306021904', 'http://www.wesleyan.edu/scic/', 'March 6, 2015')),
    photo('site-2021.webp',
          'The SCIC’s home page redesigned in white with red headings. The banner of charts is still at the top.',
          'The home page in May 2021. The site still had the same charts at the top in December 2026.',
          year='2020', credit=_archived('20210508081720', 'https://www.wesleyan.edu/scic/', 'May 8, 2021')),
]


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


def walk():
    """WALK's pictures with the stretch of the scroll (percent) in which each comes out of the last."""
    stops = ready(WALK)
    legs = max(len(stops) - 1, 1)
    for i, stop in enumerate(stops):
        stop['from'], stop['to'] = (round(100 * (i - 1 + part) / legs, 2) if i else 0 for part in (0.1, 0.9))
        stop['via'] = stops[i - 1]['door'] if i else (50, 50, 1)
    return stops


def chapters(events):
    """The history in stretches: [{'events', 'pictures'}]. A year with a picture opens a new one."""
    years = {event[0] for event in events}
    beside = {}
    for picture in ready(PHOTOS) + ready(FOUND):
        if picture['year'] in years:
            beside.setdefault(picture['year'], []).append(picture)
    stretches = []
    for event in events:
        pictures = beside.pop(event[0], [])
        if pictures or not stretches:
            stretches.append({'events': [], 'pictures': pictures})
        stretches[-1]['events'].append(event)
    return stretches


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

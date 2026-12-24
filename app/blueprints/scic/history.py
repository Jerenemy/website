"""The SCIC's record: who tutored when, who started and ran it, and where each fact comes from.
Links to its people are in people.py, the pictures beside its history in pictures.py.

ROSTERS holds what the sources say, one semester at a time; everyone's dates on /scic are worked
out from it, so a correction is made here and nowhere else. The rule for a semester: a name counts
when the roster posted during that semester lists it as working. Someone marked "on leave" does
not count, and neither does last semester's list left up at the start of the next one.

`told` is for the semesters the SCIC's site never updated its list, taken from tutors' own public
profiles. Those lists are partial, and the page draws them differently."""

from .people import initials, links

SITE = 'http://www.wesleyan.edu/scic/services/tutoring.html'
IMAGES = 'https://www.wesleyan.edu/scic/Images/'


def _web(stamp, page=SITE):
    return f'https://web.archive.org/web/{stamp}/{page}'


# Class years as the rosters print them; None where no roster gave one.
YEARS = {
    'Kristopher Truncali': "'09", 'Justin Bours': "'10", 'Wade Hsu': "'10", 'Wei Dai': "'11", 'Jeffrey Polanco': "'11",
    'Francis Chien': "'13", 'Mansoor Alam': "'15", 'Erik Islo': "'15", 'Bree Lycette': "'15", 'Husam Abdul-Kafi': "'16",
    'Lili Borland': "'16", 'Ariel Kaluzhny': "'16", 'Aaron Young': "'16", 'Catherine Alvarado': "'16", 'Trisha Arora': "'16",
    'Denise Francisco': "'16", 'Conor Hunt': "'16", 'Jack Lashner': "'16", 'Jill Moraski': "'16", 'Kira FitzGerald': "'17",
    'Miriam Lester': "'17", 'Asie Makarova': "'17", 'Danny Weiss': "'17", 'Tiffany Coons': "'18", 'Timothy Kim': "'18",
    'Zach Berkowitz': "'18", 'Shirley He': "'18", 'Sam Sheppe': "'18", 'Jonas Powell': "'18", 'Max Silvester': 'grad',
    'Jack Gorman': "'19", 'George Poulos': "'19", 'Olivia Kim': "'19", 'Alex Pachter': "'19", 'Caroline Bhupathi': "'20",
    'Fred Corpuz': "'20", 'Sam Linde': "'20", 'Lucas Eras Paiva': "'21", 'Matt Querdasi': "'21", 'Rebekah Song': "'21",
    'Zach Mines': "'21", 'Sophie Cohen': "'21", 'Sam Ephron': "'22", 'Jack Canavan-Gosselin': "'22", 'Ammie Wang': "'22",
    'Isabel Armour-Garb': "'22", 'Ava Nederlander': "'22", 'Lexie Silverman': "'23", 'Timothy Stephenson': "'23",
    'Rome Duong': "'23", 'Eliza Kuller': "'23", 'Nelson Lin': "'23", 'Matt Kim': "'23", 'Rory McClenahan': "'24",
    'Grant Conte': "'24", 'Gavin Horning-Kane': "'24", 'Trey Plante': "'24", 'Lewis Chao': "'24", 'Kendall McDermott': "'25",
    'Aleks Jacewicz': "'25", 'Chi Phan': "'25", 'Melat Amde Gebremeskel': "'25", 'Anan Afrida': "'26", 'Ambrose Vannier': "'26",
    'Jeremy Zay': "'26", 'Minji Woo': "'26", 'Tara Pandey': "'27", 'Will Walsh': "'27", 'Jake Klasky': "'28",
    'Winston Massey': "'28", 'Ken Sugsavanvit': "'29",
}

# (semester, the roster's links, the names). Every fall and spring from the oldest roster on.
ROSTERS = [
    ('Fall 2009', [_web('20090926164550')],
     'Justin Bours, Wei Dai, Wade Hsu, Jeffrey Polanco, Kristopher Truncali'),
    ('Spring 2010', [_web('20100731123328')],
     'Justin Bours, Francis Chien, Wei Dai, Wade Hsu, Jeffrey Polanco, Kristopher Truncali'),
    ('Fall 2010', [_web('20101108111547')],
     'Sam Berman, Francis Chien, Lena Dang, Zvikomborero Matenga, Neil Ni, Jeffrey Polanco, Adam Robbins-Pianka'),
    ('Spring 2011', [_web('20110205035759')],
     'Sam Berman, Francis Chien, Lena Dang, Zvikomborero Matenga, Neil Ni, Jeffrey Polanco, Adam Robbins-Pianka'),
    ('Fall 2011', [_web('20111106001218')],
     'Stanley Chang, Francis Chien, Lena Dang, Paul Hanakata, Alex Iwamoto, Zvikomborero Matenga, Neil Ni'),
    ('Spring 2012', [_web('20120306011436')],
     'Stanley Chang, Francis Chien, Lena Dang, Paul Hanakata, Alex Iwamoto, Neil Ni'),
    ('Fall 2012', [_web('20130106005129')],
     'Megan Chang, Francis Chien, Frank Fineis, Paul Hanakata, Josh Neitzel'),
    ('Spring 2013', [_web('20130306013759')],
     'Megan Chang, Francis Chien, Frank Fineis, Paul Hanakata, Josh Neitzel'),
    ('Fall 2013', [_web('20131106045006')],
     'Mansoor Alam, Megan Chang, Paul Hanakata, Josh Neitzel'),
    ('Spring 2014', [], ''),
    ('Fall 2014', [], ''),
    ('Spring 2015', [_web('20150306145350')],
     'Husam Abdul-Kafi, Mansoor Alam, Lili Borland, Erik Islo, Ariel Kaluzhny, Bree Lycette, Aaron Young'),
    ('Fall 2015', [_web('20151106083420')],
     'Catherine Alvarado, Trisha Arora, Lili Borland, Kira FitzGerald, Denise Francisco, Conor Hunt, Ariel Kaluzhny, '
     'Jack Lashner, Miriam Lester, Jill Moraski'),
    ('Spring 2016', [_web('20160419061700')],
     'Catherine Alvarado, Trisha Arora, Lili Borland, Tiffany Coons, Kira FitzGerald, Denise Francisco, Conor Hunt, '
     'Ariel Kaluzhny, Timothy Kim, Jack Lashner, Miriam Lester, Jill Moraski'),
    ('Fall 2016', [_web('20161106072257')],
     'Zach Berkowitz, Tiffany Coons, Kira FitzGerald, Jack Gorman, Timothy Kim, Miriam Lester, Asie Makarova, '
     'George Poulos, Danny Weiss'),
    ('Spring 2017', [_web('20170306205053')],
     'Tiffany Coons, Kira FitzGerald, Jack Gorman, Shirley He, Timothy Kim, Miriam Lester, Asie Makarova, '
     'George Poulos, Sam Sheppe, Max Silvester, Danny Weiss'),
    ('Fall 2017', [_web('20171008091542')],
     'Zach Berkowitz, Tiffany Coons, Jack Gorman, Shirley He, Timothy Kim, George Poulos, Jonas Powell, Sam Sheppe, '
     'Max Silvester'),
    ('Spring 2018', [_web('20180208042331'), _web('20180307071834')],
     'Zach Berkowitz, Caroline Bhupathi, Tiffany Coons, Jack Gorman, Shirley He, Olivia Kim, Timothy Kim, '
     'Alex Pachter, George Poulos, Jonas Powell, Sam Sheppe, Max Silvester'),
    ('Fall 2018', [_web('20190108042415')],
     'Caroline Bhupathi, Fred Corpuz, Lucas Eras Paiva, Jack Gorman, Olivia Kim, Alex Pachter, George Poulos, '
     'Jonas Powell'),
    ('Spring 2019', [_web('20190308064914')],
     'Caroline Bhupathi, Fred Corpuz, Sam Ephron, Lucas Eras Paiva, Jack Gorman, Olivia Kim, Alex Pachter, '
     'George Poulos, Jonas Powell, Matt Querdasi, Rebekah Song'),
    ('Fall 2019', [_web('20191108011218')],
     'Caroline Bhupathi, Jack Canavan-Gosselin, Sam Ephron, Lucas Eras Paiva, Sam Linde, Zach Mines, Ammie Wang'),
    ('Spring 2020', [_web('20200804091308')],
     'Caroline Bhupathi, Jack Canavan-Gosselin, Sam Ephron, Lucas Eras Paiva, Sam Linde, Matt Querdasi, '
     'Rebekah Song, Ammie Wang'),
    ('Fall 2020', [_web('20201127010046')],
     'Isabel Armour-Garb, Jack Canavan-Gosselin, Sam Ephron, Lucas Eras Paiva, Matt Querdasi, Ammie Wang'),
    ('Spring 2021', [_web('20210427153105')],
     'Isabel Armour-Garb, Sam Ephron, Lucas Eras Paiva, Ava Nederlander, Matt Querdasi, Rebekah Song, Ammie Wang'),
    ('Fall 2021', [_web('20211025083033')],
     'Isabel Armour-Garb, Jack Canavan-Gosselin, Sophie Cohen, Sam Ephron, Rory McClenahan, Ava Nederlander, '
     'Lexie Silverman, Ammie Wang'),
    ('Spring 2022', [_web('20220308042350')],
     'Isabel Armour-Garb, Jack Canavan-Gosselin, Sophie Cohen, Grant Conte, Sam Ephron, Rory McClenahan, '
     'Ava Nederlander, Lexie Silverman, Timothy Stephenson, Ammie Wang'),
    ('Fall 2022', [_web('20221002043532')],
     'Rome Duong, Eliza Kuller, Nelson Lin, Rory McClenahan, Lexie Silverman'),
    ('Spring 2023', [_web('20230130055537'), _web('20230410205451')],
     'Anan Afrida, Rome Duong, Gavin Horning-Kane, Matt Kim, Eliza Kuller, Nelson Lin, Rory McClenahan, '
     'Kendall McDermott, Trey Plante, Lexie Silverman'),
    ('Fall 2023', [_web('20230929044636')],
     'Lewis Chao, Gavin Horning-Kane, Rory McClenahan, Kendall McDermott'),
    ('Spring 2024', [], ''),
    ('Fall 2024', [], ''),
    ('Spring 2025', [IMAGES + 'SCIC_Spring_2025.png'],
     'Melat Amde Gebremeskel, Aleks Jacewicz, Kendall McDermott, Tara Pandey, Chi Phan, Ambrose Vannier'),
    ('Fall 2025', [IMAGES + 'SCIC_Fall2025.jpg'],
     'Tara Pandey, Ambrose Vannier, Minji Woo, Jeremy Zay'),
    ('Spring 2026', [IMAGES + 'SCIC%20Spring%2026%20Schedule_webpage.jpg'],
     'Ambrose Vannier, Will Walsh, Minji Woo, Jeremy Zay'),
    ('Fall 2026', [IMAGES + 'SCIC_Fall_2026.png'],
     'Jake Klasky, Winston Massey, Tara Pandey, Ken Sugsavanvit, Will Walsh, Jeremy Zay'),
]

# From tutors' public profiles: (name, first semester, last semester), filling only what no roster shows.
TOLD = [
    ('Husam Abdul-Kafi', 'Spring 2014', 'Fall 2014'),
    ('Bree Lycette', 'Spring 2014', 'Fall 2014'),
    ('Erik Islo', 'Spring 2014', 'Fall 2014'),
    ('Ariel Kaluzhny', 'Fall 2014', 'Fall 2014'),
    ('Aleks Jacewicz', 'Fall 2023', 'Fall 2024'),
    ('Ambrose Vannier', 'Spring 2024', 'Fall 2024'),
    ('Tara Pandey', 'Fall 2024', 'Fall 2024'),
    ('Chi Phan', 'Fall 2024', 'Fall 2024'),
]

TERMS = [term for term, _, _ in ROSTERS]


def _runs(kinds):
    """The stretches of one person's line: [(kind, first index, length)], kind seen, told or gap."""
    first, last = min(kinds), max(kinds)
    runs = []
    for i in range(first, last + 1):
        kind = kinds.get(i, 'gap')
        if runs and runs[-1][0] == kind:
            runs[-1][2] += 1
        else:
            runs.append([kind, i, 1])
    return [{'kind': kind, 'at': at, 'len': length} for kind, at, length in runs]


def handover(people):
    """The shortest chain from the first roster to me in which each shared a semester with the next:
    [(name, the last semester they shared with the one before)]. None if the record breaks."""
    at = {p['name']: {TERMS.index(term) for term in p['terms']} for p in people}
    chains = [[(name, None)] for name in at if 0 in at[name]]
    reached = {chain[0][0] for chain in chains}
    for chain in chains:  # grows as it is read: the nearest first
        name = chain[-1][0]
        if name == 'Jeremy Zay':
            return chain
        for other in at:
            if other not in reached and at[name] & at[other]:
                reached.add(other)
                chains.append(chain + [(other, TERMS[max(at[name] & at[other])])])


def tutors():
    """Everyone who has tutored, in the order they first appear, with the line the page draws."""
    kinds = {}
    for i, (_, _, names) in enumerate(ROSTERS):
        for name in filter(None, names.split(', ')):
            kinds.setdefault(name, {})[i] = 'seen'
    for name, first, last in TOLD:
        for i in range(TERMS.index(first), TERMS.index(last) + 1):
            kinds.setdefault(name, {}).setdefault(i, 'told')
    people = []
    for name, semesters in kinds.items():
        first, last = min(semesters), max(semesters)
        now = last == len(TERMS) - 1
        when = TERMS[first] if first == last and not now else f"{TERMS[first]} – {'now' if now else TERMS[last]}"
        people.append({'name': name, 'id': name.lower().replace(' ', '-'), 'year': YEARS.get(name), 'first': first, 'last': last, 'now': now, 'when': when,
                       'told': 'told' in semesters.values(), 'runs': _runs(semesters),
                       'at': sorted(semesters), 'terms': [TERMS[i] for i in sorted(semesters)],
                       'since': TERMS[first][-4:], 'initials': initials(name), 'links': links(name)})
    return sorted(people, key=lambda p: (p['first'], p['last'], p['name'].split()[-1]))


# ---------------------------------------------------------------- how it got here

def on(term):
    """The names on one semester's roster."""
    return ROSTERS[TERMS.index(term)][2].split(', ')


NEWS = 'https://newsletter.blogs.wesleyan.edu/'
# Two sources are not one page: `roster` is the list of archived rosters and `profiles` the tutors'
# own public profiles (each linked beside its owner's name, when it was certain; see people.py).
SOURCES = {
    'roster': ('The SCIC’s posted rosters, linked by semester below', '#rosters'),
    'profiles': ('Tutors’ own public profiles, for the semesters no roster covers', None),
    'minutes': ('ITS and science faculty meeting report, March 30, 2007', 'https://dokuwiki.wesleyan.edu/doku.php?id=its:nsm_minutes'),
    'arrival': ('Wesleyan’s HPC wiki, “Cluster Arrival Day,” February 1, 2007', 'https://dokuwiki.wesleyan.edu/doku.php?id=cluster:22'),
    'cluster': ('Wesleyan Connection, “New Computer Cluster Will Improve Research Campus-Wide,” 2007', NEWS + '2007/02/16/0207cluster-htm/'),
    'open-house': ('Wesleyan Connection, “Open House Reveals ITS Backstage on Nov. 12,” 2008', NEWS + '2008/11/11/open-house-reveals-its-backstage-on-nov-12'),
    'posters': ('Michael Weir’s comment on Michael Roth’s blog, July 2009', 'https://roth.blogs.wesleyan.edu/2009/07/22/live-biology/'),
    'members': ('The SCIC’s own members page, archived July 2010', _web('20100731123329', 'http://www.wesleyan.edu/scic/members/members.html')),
    'grant-news': ('Wesleyan Connection, “NSF Grant Improves Numerical Modeling Capacity at Wesleyan,” 2010', NEWS + '2010/05/12/298736-nsf-grant-to-double-numerical-modeling-capacity'),
    'grant': ('NSF award 0959856, 2010', 'https://www.nsf.gov/awardsearch/showAward?AWD_ID=0959856'),
    'meij': ('Henk Meij’s CV, 2016', 'https://dokuwiki.wesleyan.edu/doku.php?id=henk:web:cv2016'),
    'coons': ('Tiffany Coons’s Merit page, 2017', 'https://meritpages.com/coons.tiffany'),
    'wiki': ('Wesleyan’s HPC wiki, “Structure and History of HPCC,” 2020', 'https://dokuwiki.wesleyan.edu/doku.php?id=cluster:189'),
    'bio': ('Manolis Kaparakis’s bio in a Wellesley workshop program, about 2014', 'https://static1.squarespace.com/static/577c2498440243bd5e6a61cb/t/578166966b8f5b118a2b9e9c/1468098200064/9.+Big+Data-Implications+for+the+Liberal+Arts+Curriculum.pdf'),
    'kaparakis': ('Manolis Kaparakis’s bio at the Delta Lab', 'https://deltalab.wescreates.wesleyan.edu/our-people'),
}

# (year, title, what happened, sources, the people it names). A year may come twice.
EVENTS = [
    ('2006', 'The cluster',
     'In July, Francis Starr, David Beveridge and Kathryn Johnston win a $190,000 NSF grant for a 288-processor '
     'computing cluster that Wesleyan’s faculty and students can share.', ['minutes', 'cluster'],
     ['Francis Starr', 'David Beveridge', 'Kathryn Johnston']),
    ('2007', 'The racks arrive',
     'On February 1 the cluster reaches the fifth floor of Exley, where Henk Meij will run it. The cluster’s wiki has '
     'photos of the day, with these captions.', ['arrival', 'minutes', 'grant-news'], ['Henk Meij']),
    ('2007', 'The proposal',
     'By March, seven professors and ITS staff have asked a university innovation fund for a center to go with the '
     'cluster. They want a half-time staff member, a summer program, and undergraduate tutors, on the model of the '
     'Writing Workshop and the Math Workshop.', ['minutes'],
     ['David Beveridge', 'Danny Krizanc', 'Francis Starr', 'Michael Weir', 'Ganesan Ravishanker', 'Michael Roy', 'Jolee West']),
    ('2008', 'Up and running',
     'By November it has a coordinator, Yun Liu, and a stop on the ITS open house tour of Exley’s first floor. The '
     'program lists it as Act III, Scene 1.', ['open-house'], ['Yun Liu']),
    ('2009', 'The oldest roster I found',
     'In July, SCIC students are due to show their summer work at a research poster session in Exley. The September '
     'roster has five tutors: Justin Bours, Wei Dai, Wade Hsu, Jeffrey Polanco and Kristopher Truncali. They cover '
     'every day but Saturday, and meet on Thursdays at 12:30.', ['posters', 'roster'],
     on('Fall 2009')),
    ('2010', 'A bigger cluster',
     'A second NSF grant, for $298,736, pays to roughly double the cluster and add a genomics database server. Some '
     'of the tutors know molecular simulation, and list Amber, VMD, AutoDock and Gaussian.', ['grant-news', 'grant', 'members'], []),
    ('2015', 'Computer science takes over',
     'Eight of the ten tutors in the fall are computer science majors, and the skills they list are Python, Java and '
     'SML. The other two study physics and still help with the cluster.', ['roster'], on('Fall 2015')),
    ('2016', 'Twelve tutors at once',
     'The spring roster is the longest I found. In June Tiffany Coons becomes head tutor, with a staff of nine and '
     'more than 30 visitors a week.', ['roster', 'coons'], on('Spring 2016')),
    ('2020', 'Under the QAC',
     'By now the director of the Quantitative Analysis Center picks who leads the SCIC, and the cluster is officially '
     'part of it.', ['wiki'], []),
    ('2025', 'I start',
     'In September I join Tara Pandey, Ambrose Vannier and Minji Woo. A year later there are six of us.', ['roster'],
     on('Fall 2025')),
]

# (role, who held it and when, sources, the people it names)
LEADERS = [
    ('Coordinators',
     'Yun Liu, in the records from November 2008 to September 2009. Manolis Kaparakis, who has directed Wesleyan’s '
     'Centers for Advanced Computing since 2008, has coordinated the SCIC too and still oversees it.',
     ['open-house', 'roster', 'kaparakis', 'bio'], ['Yun Liu', 'Manolis Kaparakis']),
    ('Staff',
     'Adam Robbins-Pianka helped with databases and informatics in 2010 and 2011. Henk Meij, who ran the '
     'cluster, taught tutors to use it in a workshop every June.', ['roster', 'meij'], ['Adam Robbins-Pianka', 'Henk Meij']),
    ('Head tutors',
     'Francis Chien was student manager from 2010 to 2013, Mansoor Alam was a head tutor, and Tiffany Coons took '
     'the job in June 2016. Ambrose Vannier had it in 2025–26, and Tara Pandey has it now.', ['profiles', 'coons'],
     ['Francis Chien', 'Mansoor Alam', 'Tiffany Coons', 'Ambrose Vannier', 'Tara Pandey']),
]

# What each person proposed or ran, where the page has room for a word beside the name.
ROLES = {
    'Francis Starr': 'physics', 'David Beveridge': 'chemistry', 'Kathryn Johnston': 'astronomy', 'Danny Krizanc': 'computer science',
    'Michael Weir': 'biology', 'Ganesan Ravishanker': 'ITS', 'Michael Roy': 'ITS', 'Jolee West': 'ITS', 'Yun Liu': 'coordinator',
    'Henk Meij': 'ran the cluster', 'Manolis Kaparakis': 'QAC',
}


def everyone(tutored):
    """Every person the page draws, by name: the tutors, and the faculty and staff in ROLES."""
    others = [{'name': name, 'year': role, 'runs': [], 'links': links(name), 'initials': initials(name)}
              for name, role in ROLES.items()]
    return {p['name']: p for p in tutored + others}

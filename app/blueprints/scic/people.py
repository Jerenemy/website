"""Where to find the SCIC's people elsewhere: the links beside their names on /scic.

TO TAKE SOMEONE'S LINKS OFF THE PAGE, delete their line from LINKS. Their name and dates stay; to
take a tutor off altogether, delete the name from history.ROSTERS (and YEARS, and TOLD) too.

One line per person, any number of addresses with spaces between. Each was found by an ordinary web
search and is here only because it names Wesleyan together with the person's years, field or job
there. A page that merely shares a name does not go in. The icon follows from the address."""

LINKS = {
    # tutors, in the order they arrived
    'Adam Robbins-Pianka': 'https://www.colorado.edu/certificate/iqbiology/node/158',
    'Zvikomborero Matenga': 'https://online.stat.psu.edu/statprogram/user/21',
    'Paul Hanakata': 'https://www.linkedin.com/in/paul-hanakata-phd-b74785156/ https://phanakata.github.io/',
    'Megan Chang': 'https://www.linkedin.com/in/megan-chang-3a694068/',
    'Frank Fineis': 'https://www.linkedin.com/in/frank-fineis-41770277/ https://ffineis.github.io/',
    'Ariel Kaluzhny': 'https://www.linkedin.com/in/arielkaluzhny/',
    'Aaron Young': 'https://www.linkedin.com/in/aaron-w-young/',
    'Catherine Alvarado': 'https://www.linkedin.com/in/alvaradocatherine/',
    'Denise Francisco': 'https://www.linkedin.com/in/denise-francisco-35851158/',
    'Jack Lashner': 'https://www.linkedin.com/in/jack-lashner-a8643b71/ https://github.com/jlashner',
    'Kira FitzGerald': 'https://github.com/KiraFitz',
    'Miriam Lester': 'https://www.linkedin.com/in/miriam-lester-a25465a6/',
    'Tiffany Coons': 'https://www.linkedin.com/in/tiffanycoons/',
    'Timothy Kim': 'https://www.linkedin.com/in/timothy-taeho-kim/',
    'Danny Weiss': 'https://www.linkedin.com/in/danny-weiss-96b820b4/ https://dkweiss.net/',
    'Jack Gorman': 'https://www.linkedin.com/in/jack-gorman-81a122114/',
    'George Poulos': 'https://www.linkedin.com/in/poulosgeorge/',
    'Jonas Powell': 'https://www.linkedin.com/in/jonas-powell/ https://github.com/Jonasori',
    'Olivia Kim': 'https://www.linkedin.com/in/oliviadkim/',
    'Alex Pachter': 'https://www.linkedin.com/in/alex-pachter-2b4bb3103/',
    'Fred Corpuz': 'https://www.linkedin.com/in/fredcorpuz06/ https://github.com/fredcorpuz06',
    'Lucas Eras Paiva': 'https://www.linkedin.com/in/lucaseraspaiva/',
    'Rebekah Song': 'https://www.linkedin.com/in/rebekahsong/',
    'Sam Ephron': 'https://www.linkedin.com/in/sam-ephron/',
    'Zach Mines': 'https://www.linkedin.com/in/zach-mines-648044154/',
    'Jack Canavan-Gosselin': 'https://www.linkedin.com/in/jack-canavan-gosselin/',
    'Isabel Armour-Garb': 'https://www.linkedin.com/in/isabel-armour-garb/ https://github.com/iarmourgarb',
    'Rory McClenahan': 'https://www.linkedin.com/in/rory-mcclenahan/',
    'Grant Conte': 'https://www.linkedin.com/in/grantconte/',
    'Eliza Kuller': 'https://www.linkedin.com/in/eliza-kuller-78300519b/',
    'Anan Afrida': 'https://www.linkedin.com/in/anan-afrida/ https://ananafrida.vercel.app/ https://github.com/ananafrida',
    'Trey Plante': 'https://www.linkedin.com/in/treyplante https://github.com/trey3p',
    'Gavin Horning-Kane': 'https://www.linkedin.com/in/gavin-horning-kane-0b183626b/',
    'Kendall McDermott': 'https://www.linkedin.com/in/kendall-mcdermott-b291531a7/',
    'Aleks Jacewicz': 'https://www.linkedin.com/in/aleksandra-jacewicz/',
    'Ambrose Vannier': 'https://assessment.wescreates.wesleyan.edu/lab/team/ambrose-v/',
    'Chi Phan': 'https://www.linkedin.com/in/chiphann/',
    'Tara Pandey': 'https://www.linkedin.com/in/tara-pandey/',
    'Jeremy Zay': 'https://www.linkedin.com/in/jeremy-zay/ https://jeremyzay.com',
    'Winston Massey': 'https://www.linkedin.com/in/winston-massey-b3b180322/',
    # faculty and staff
    'David Beveridge': 'https://www.linkedin.com/in/david-beveridge-13a78625/ https://dbeveridge.web.wesleyan.edu',
    'Danny Krizanc': 'https://dkrizanc.web.wesleyan.edu',
    'Francis Starr': 'https://fstarr.faculty.wesleyan.edu/',
    'Ganesan Ravishanker': 'https://blogs.wellesley.edu/ravisblog/?p=2',
    'Henk Meij': 'https://dokuwiki.wesleyan.edu/doku.php?id=henk:web:cv2016',
    'Kathryn Johnston': 'http://user.astro.columbia.edu/~kvj/',
    'Manolis Kaparakis': 'https://www.wesleyan.edu/qac/people.html',
    'Michael Roy': 'https://www.middlebury.edu/stories/archive/2008/05/michael-roy-appointed-dean-library-and-information-services',
    'Michael Weir': 'https://weirlab.research.wesleyan.edu/',
}

HOSTS = {'www.linkedin.com': ('linkedin', 'LinkedIn'), 'github.com': ('github', 'GitHub')}


def links(name):
    """A person's links as the page draws them: [{'href', 'icon', 'label'}]."""
    found = []
    for href in LINKS.get(name, '').split():
        icon, label = HOSTS.get(href.split('/')[2], ('web', 'website'))
        found.append({'href': href, 'icon': icon, 'label': label})
    return found


def initials(name):
    """The first letters of the first and last names: what stands in the middle of a ring."""
    words = name.split()
    return words[0][0] + words[-1][0]

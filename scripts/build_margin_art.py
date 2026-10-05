from pathlib import Path
from math import sin, cos, pi, sqrt, exp
root=Path(__file__).resolve().parents[1]

def line(x1,y1,x2,y2,extra=''):
    return f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" {extra}/>'
def path(points,extra=''):
    return '<path d="M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in points)+'" '+extra+'/>'
def circle(x,y,r,extra=''):
    return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" {extra}/>'
studies={}
# A contour family around imperfect geometry. These are graphic studies, not measurements.
shapes=[]
for j in range(29):
    p=[]
    for i in range(181):
        t=i/180*2*pi
        r=115+j*1.9+8*sin(t*3+j*.04)+14*cos(t*6+j*.055)
        p.append((320+r*cos(t)*1.03,238+r*sin(t)*.98))
    shapes.append(path(p, 'stroke="currentColor" stroke-width=".65" opacity=".22"'))
shapes.append(path([(320+132*cos(i/6*2*pi+.18),238+132*sin(i/6*2*pi+.18)) for i in range(7)],'class="art-accent art-trace" stroke-width="1.1"'))
for i in range(6):
    t=i/6*2*pi+.18
    shapes.append(circle(320+132*cos(t),238+132*sin(t),2.6,'class="art-accent-fill" stroke="none"'))
studies['polydiff']=''.join(shapes)
# An airy structural network, projected from a sphere.
network=[]; pts=[]
for i in range(82):
    z=1-2*(i+.5)/82;t=i*2.3999632297;r=sqrt(1-z*z)
    x,y=r*cos(t),r*sin(t)
    pts.append((320+x*190,235+z*170,y))
for i,(x,y,z) in enumerate(pts):
    neighbors=sorted(range(len(pts)),key=lambda k:(pts[k][0]-x)**2+(pts[k][1]-y)**2+(pts[k][2]-z)**2*18000)[1:4]
    for k in neighbors:
        if k>i: network.append(line(x,y,pts[k][0],pts[k][1],f'stroke="currentColor" stroke-width=".65" opacity="{.12+.15*(z+1)/2:.3f}"'))
    network.append(circle(x,y,1.4+max(z,0)*.5,'fill="currentColor" stroke="none" opacity=".4"'))
network.append(path([(286,206),(318,197),(342,219),(366,208),(381,236)],'class="art-accent art-trace" stroke-width="1.3"'))
for x,y in [(286,206),(318,197),(342,219),(366,208),(381,236)]:network.append(circle(x,y,3,'class="art-accent-fill" stroke="none"'))
studies['diffusion']=''.join(network)
studies['reinforcement-learning']=''.join(network)
studies['network']=''.join(network)
curves=[]
for y in range(100,401,60):curves.append(line(90,y,550,y,'stroke="currentColor" stroke-width=".6" opacity=".1"'))
for x in range(90,551,92):curves.append(line(x,80,x,400,'stroke="currentColor" stroke-width=".6" opacity=".1"'))
for j in range(14):
    p=[]
    for i in range(161):
        u=i/160;x=90+460*u;y=348-210*(1-exp(-u*(2.8+j*.04)))+sin(u*pi*2+j*.05)*(25+j*1.2)+j*3
        p.append((x,y))
    curves.append(path(p, 'stroke="currentColor" stroke-width=".7" opacity=".25"'))
curves.append(path([(90+460*i/160,350-200*(1-exp(-i/160*3.1))+sin(i/160*pi*2+.8)*30) for i in range(161)],'class="art-accent art-trace" stroke-width="1.3"'))
curves.append(line(382,80,382,400,'class="art-accent" stroke-width=".6" stroke-dasharray="2 5"'))
curves.append(circle(382,178,3,'class="art-accent-fill" stroke="none"'))
studies['curves']=''.join(curves)
chess=[]
for y in range(8):
    for x in range(8):
        chess.append(f'<rect x="{168+x*38}" y="{78+y*38}" width="38" height="38" fill="currentColor" stroke="none" opacity="{.07 if (x+y)%2 else .015}"/>')
chess.append('<rect x="168" y="78" width="304" height="304" stroke="currentColor" stroke-width=".6" opacity=".25"/>')
chess.append('<path d="M263 325V211H370" class="art-accent art-trace" stroke-width="1" stroke-dasharray="3 5"/>')
for x,y in [(263,325),(370,211)]:chess.append(circle(x,y,4,'class="art-accent-fill" stroke="none"'))
chess.append('<path d="M359 201V195L374 182L368 176L359 183L355 179L369 164V158L379 163C395 170 397 187 388 197V205H359ZM355 210H394" class="art-accent" stroke-width="1.3"/>')
studies['chess']=''.join(chess)
archive=[]
for i in range(8):
    y=110+i*35
    archive.append(line(112,y+15,528,y+15,'stroke="currentColor" stroke-width=".6" opacity=".12"'))
    for j in range(4):
        x=112+j*104; w=52+20*sin(i*4+j*7)
        archive.append(f'<rect x="{x}" y="{y}" width="{w:.2f}" height="2" fill="currentColor" stroke="none" opacity=".28"/>')
archive.append('<path d="M312 194V166H479" class="art-accent art-trace" stroke-width=".8"/>')
archive.append('<rect x="320" y="213" width="98" height="3" class="art-accent-fill" stroke="none"/>')
archive.append(circle(479,166,3,'class="art-accent-fill" stroke="none"'))
studies['archive']=''.join(archive)
sonar=[]
for j in range(30):
    r=28+j*5.1
    sonar.append(f'<ellipse cx="320" cy="236" rx="{r:.2f}" ry="{r*.82:.2f}" stroke="currentColor" stroke-width=".65" opacity="{.12+.12*j/30:.3f}" transform="rotate({j*.6:.2f} 320 236)"/>')
sonar.append('<path d="M320 236L445 130" class="art-accent art-trace" stroke-width="1"/>')
sonar.append(circle(407,162,3,'class="art-accent-fill" stroke="none"'))
studies['sonar']=''.join(sonar)
scan=[]
for j in range(26):
    pts2=[]
    for i in range(9):
        t=i/8*2*pi; r=94+j*3;pts2.append((320+r*cos(t)*1.15,240+r*sin(t)*.82))
    scan.append(path(pts2,'stroke="currentColor" stroke-width=".6" opacity=".23"'))
scan.append(line(336,65,336,415,'class="art-accent art-trace" stroke-width=".9"'))
scan.append('<path d="M115 124V97H142M498 97H525V124M115 358V385H142M498 385H525V358" stroke="currentColor" stroke-width=".8" opacity=".4"/>')
studies['scan']=''.join(scan)
language=[]
for y in range(7):
    for x in range(9):
        length=10+13*(1+sin(x*6.8+y*4.5))
        language.append(f'<rect x="{115+x*46}" y="{121+y*34}" width="{length:.2f}" height="2.2" fill="currentColor" stroke="none" opacity=".3"/>')
language.append('<rect x="345" y="223" width="30" height="2.2" class="art-accent-fill" stroke="none"/>')
language.append('<path d="M347 207V191H440V207" class="art-accent art-trace" stroke-width=".7"/>')
studies['language']=''.join(language)
audio=[]
for j in range(20):
    pts2=[]
    for i in range(241):
        u=i/240; envelope=sin(u*pi)**2
        amplitude=(32+j*1.8)*envelope
        pts2.append((90+u*460,240+sin(u*38+j*.08)*cos(u*13)*amplitude))
    audio.append(path(pts2,'stroke="currentColor" stroke-width=".7" opacity=".2"'))
audio.append(line(330,113,330,367,'class="art-accent art-trace" stroke-width=".9"'))
audio.append(circle(330,242,3,'class="art-accent-fill" stroke="none"'))
studies['audio']=''.join(audio)
asteroids=[]
for i,(x,y,r) in enumerate([(205,200,64),(442,300,49),(435,143,28)]):
    pts2=[]
    for j in range(10):
        t=j/9*2*pi; rr=r*(.9+.12*sin(j*3+i));pts2.append((x+rr*cos(t),y+rr*sin(t)))
    asteroids.append(path(pts2,'stroke="currentColor" stroke-width=".8" opacity=".6"'))
asteroids.append('<path d="M322 254L307 282L322 276L337 282Z" class="art-accent" stroke-width="1.1"/>')
asteroids.append('<path d="M322 287L322 311M322 321L322 345" stroke="currentColor" stroke-width=".6" opacity=".25"/>')
for i in range(26):asteroids.append(circle(100+(i*127)%440,90+(i*71)%300,.8,'fill="currentColor" stroke="none" opacity=".2"'))
studies['asteroids']=''.join(asteroids)
studies['generic']=studies['polydiff']
parts=['{% macro artwork(kind="generic", label="Geometric visual study") -%}', '<svg class="artwork" viewBox="0 0 640 480" fill="none" role="img" aria-label="{{ label }}" xmlns="http://www.w3.org/2000/svg">']
for i,(kind,content) in enumerate(studies.items()):
    parts.append(('{% if' if i==0 else '{% elif')+' kind == "'+kind+'" %}')
    parts.append(content)
parts.extend(['{% else %}',studies['generic'],'{% endif %}','</svg>','{%- endmacro %}'])
(root/'app/templates/_art.html').write_text('\n'.join(parts))
for kind, content in studies.items():
    style='<style>.art-accent{stroke:#254df2}.art-accent-fill{fill:#254df2}.art-soft{opacity:.18}.art-mid{opacity:.45}</style>'
    (root/f'app/static/img/margin/{kind}.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" fill="none" color="#20201e">'+style+'<rect width="640" height="480" fill="#f4f3ef"/><g id="study">'+content+'</g></svg>')
# A fresh typeset brand composition for social previews; rasterized from code later.
(root/'app/static/img/margin/social.svg').write_text('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f4f3ef"/><g font-family="Arial,Helvetica,sans-serif" fill="#20201e"><text x="58" y="58" font-size="21" font-weight="600">JZ</text><text x="780" y="158" font-size="12" fill="#73756e">SELECTED WORK / 01—04</text><text x="780" y="216" font-size="30" letter-spacing="-1.5">Polydiff</text><text x="780" y="279" font-size="30" letter-spacing="-1.5">Curve Explorer</text><text x="780" y="342" font-size="30" letter-spacing="-1.5">KArchive</text><text x="780" y="405" font-size="30" letter-spacing="-1.5">Zaychess</text><text x="45" y="554" font-size="155" letter-spacing="-12">Jeremy Zay</text></g><g stroke="#cecec5" stroke-width="1"><path d="M58 196H1135M780 171H1135M780 235H1135M780 299H1135M780 363H1135M780 426H1135"/></g><path d="M58 196H63" stroke="#254df2" stroke-width="2"/><circle cx="1134" cy="452" r="2" fill="#254df2"/></svg>''')
print('Created twelve vector studies and new social composition.')

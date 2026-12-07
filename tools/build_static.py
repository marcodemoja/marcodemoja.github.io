"""Build the static DM Solutions site from the approved mock-ups (v8 IT + v8 EN).

Output: <out>/ with index.html (language pick), it/, en/, assets/, 404.html, robots.txt, favicon.svg.
Set SITE_URL (env) once the domain exists: canonical, hreflang, og:url, og:image and sitemap.xml are added only then.
The contact address is taken from the mock-up's own email button.
"""
import os, re, shutil, sys

IT, EN, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SITE_URL = os.environ.get('SITE_URL', '').rstrip('/')
THREE = '/tmp/three/package/build/three.min.js'
FONTS = '/tmp/fonts/x/package/files'

def read(p): return open(p, encoding='utf-8').read()
def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)

it, en = read(IT), read(EN)
MAILTO = re.search(r'href="(mailto:[^"]+)"', it).group(1)
LI = re.search(r'href="(https://www\.linkedin\.com/[^"]+)"', it).group(1)
css = re.search(r'<style>(.*?)</style>', it, re.S).group(1)
assert css == re.search(r'<style>(.*?)</style>', en, re.S).group(1), 'CSS differs between IT and EN'
js_it = re.search(r'<script>\n(.*?)</script>', it, re.S).group(1)

# ---------- shared JS: the few strings come from window.I18N set by each page
js = js_it
def jrep(a, b):
    global js
    assert js.count(a) == 1, a[:70]; js = js.replace(a, b)
jrep("plainA.lastChild.textContent=p?'Attiva l\\'animazione 3D':'Disattiva l\\'animazione 3D';",
     "plainA.lastChild.textContent=p?I18N.on3d:I18N.off3d;")
jrep("PHASES=['Revisione su ogni risultato', 'Revisione a campione', 'In autonomia, con monitoraggio'];", "PHASES=I18N.phases;")
js = "const I18N=window.I18N;\n" + js
# remember the language the visitor picks
js += "\ndocument.querySelectorAll('a[data-lang]').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('lang',a.dataset.lang)}catch(e){}}));\n"

I18N = {
 'it': "{on3d:\"Attiva l'animazione 3D\",off3d:\"Disattiva l'animazione 3D\",phases:['Revisione su ogni risultato','Revisione a campione','In autonomia, con monitoraggio']}",
 'en': "{on3d:'Turn on the 3D animation',off3d:'Turn off the 3D animation',phases:['Review on every result','Sample review','Autonomous, monitored']}",
}
META = {
 'it': dict(title='DM Solutions | Software e AI, ognuno al suo posto',
            desc="Software per il web e AI messi al lavoro nei tuoi processi: codice dove la regola è chiara, AI dove serve giudicare, revisione umana finché il sistema non è affidabile.",
            locale='it_IT', other='en', other_label='EN', other_name='English',
            foot='Software per il web e AI, ognuno al suo posto.'),
 'en': dict(title='DM Solutions | Software and AI, each in its place',
            desc='Web software and AI put to work in your processes: code where the rule is clear, AI where judgement is needed, human review until the system is reliable.',
            locale='en_GB', other='it', other_label='IT', other_name='Italiano',
            foot='Web software and AI, each in its place.'),
}
FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><rect width="26" height="26" rx="6" fill="#0C1626"/><rect x="2.5" y="9.5" width="7" height="7" fill="#8CC8FF"/><path d="M13 7.5l4.6 5.5-4.6 5.5-4.6-5.5z" fill="#FFC65C"/><circle cx="21" cy="13" r="3.2" fill="#FF9FBF"/></svg>'

def page(src, lang):
    m = META[lang]
    s = src
    def rep(a, b, cnt=1):
        nonlocal s
        assert s.count(a) == cnt, (lang, a[:70], s.count(a)); s = s.replace(a, b)
    alt = ''
    if SITE_URL:
        alt = (f'<link rel="canonical" href="{SITE_URL}/{lang}/">\n'
               f'<link rel="alternate" hreflang="it" href="{SITE_URL}/it/">\n'
               f'<link rel="alternate" hreflang="en" href="{SITE_URL}/en/">\n'
               f'<link rel="alternate" hreflang="x-default" href="{SITE_URL}/">\n'
               f'<meta property="og:url" content="{SITE_URL}/{lang}/">\n'
               f'<meta property="og:image" content="{SITE_URL}/assets/img/og.jpg">\n')
    new_head = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{m['title']}</title>
<meta name="description" content="{m['desc']}">
<meta name="theme-color" content="#0C1626">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="preload" href="../assets/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../assets/fonts/atkinson-hyperlegible-next-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/css/site.css?v=3">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DM Solutions">
<meta property="og:title" content="{m['title']}">
<meta property="og:description" content="{m['desc']}">
<meta property="og:locale" content="{m['locale']}">
<meta name="twitter:card" content="summary_large_image">
{alt}</head>'''
    s = new_head + s[s.index('</head>') + len('</head>'):]
    # language switch in the header, next to Menu
    rep('<button class="btn" id="open" type="button"',
        f'<a class="btn lang" href="../{m["other"]}/" hreflang="{m["other"]}" lang="{m["other"]}" data-lang="{m["other"]}" aria-label="{m["other_name"]}">{m["other_label"]}</a>\n  <button class="btn" id="open" type="button"')
    rep('src="presence.jpg"', 'src="../assets/img/presence.jpg"')
    rep('src="seo.jpg"', 'src="../assets/img/seo.jpg"')
    # footer: no more "mock-up" note
    s = re.sub(r'<footer>.*?</footer>', f'<footer><span>© 2026 DM Solutions</span><span>{m["foot"]}</span><a href="{MAILTO}">Email</a><a href="{LI}">LinkedIn</a></footer>', s, count=1, flags=re.S)
    # scripts: local three.js + shared site.js
    s = re.sub(r'<script src="https://cdnjs[^"]+"></script>\n<script>\n.*?</script>',
               f'<script>window.I18N={I18N[lang]};</script>\n<script src="../assets/js/three.min.js"></script>\n<script src="../assets/js/site.js?v=3"></script>', s, count=1, flags=re.S)
    assert 'cdnjs' not in s and 'fonts.googleapis' not in s and 'Mock-up' not in s and '<style>' not in s, lang
    return s

FONTFACE = ''.join(f'''@font-face{{font-family:"Atkinson Hyperlegible Next";font-style:normal;font-weight:{w};font-display:swap;src:url(../fonts/atkinson-hyperlegible-next-latin-{w}-normal.woff2) format("woff2")}}
''' for w in (400, 600, 800))
EXTRA_CSS = '''
/* static site: language switch and footer links */
.btn.lang{min-width:44px;justify-content:center;padding:10px 14px;margin-left:auto}
header{gap:10px}
footer a{color:var(--mut);text-decoration:none}footer a:hover{color:var(--ink);text-decoration:underline}
/* layout: logo at the left edge, content centred on the screen, rail on the right */
header{padding-left:max(4vw,16px);padding-right:max(2vw,18px)}
@media(min-width:901px){#open{display:none}}
@media(min-width:1101px){main .band,main footer{max-width:none;padding-left:max(230px,calc((100vw - 1100px)/2));padding-right:max(230px,calc((100vw - 1100px)/2))}}
'''

if os.path.exists(OUT): shutil.rmtree(OUT)
write(f'{OUT}/assets/css/site.css', FONTFACE + css.strip() + '\n' + EXTRA_CSS)
write(f'{OUT}/assets/js/site.js', js.strip() + '\n')
os.makedirs(f'{OUT}/assets/img', exist_ok=True); os.makedirs(f'{OUT}/assets/fonts', exist_ok=True)
shutil.copy(THREE, f'{OUT}/assets/js/three.min.js')
shutil.copy('/tmp/three/package/LICENSE', f'{OUT}/assets/js/three.LICENSE.txt')
for w in (400, 600, 800):
    shutil.copy(f'{FONTS}/atkinson-hyperlegible-next-latin-{w}-normal.woff2', f'{OUT}/assets/fonts/')
shutil.copy('/tmp/fonts/x/package/LICENSE', f'{OUT}/assets/fonts/OFL.txt')
for img in ('presence.jpg', 'seo.jpg'):
    shutil.copy(os.path.join(os.path.dirname(IT), img), f'{OUT}/assets/img/{img}')
write(f'{OUT}/it/index.html', page(it, 'it'))
write(f'{OUT}/en/index.html', page(en, 'en'))
write(f'{OUT}/favicon.svg', FAVICON)

alts = ''
if SITE_URL:
    alts = ''.join(f'<link rel="alternate" hreflang="{h}" href="{SITE_URL}/{p}">\n' for h, p in (('it', 'it/'), ('en', 'en/'), ('x-default', '')))
# root: send the visitor to their language (a choice made with the switch wins)
write(f'{OUT}/index.html', f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DM Solutions</title>
<meta name="description" content="{META['it']['desc']}">
<meta name="theme-color" content="#0C1626">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
{alts}<script>
(function(){{var l=null;try{{l=localStorage.getItem('lang')}}catch(e){{}}
if(l!=='it'&&l!=='en'){{var a=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']);l='en';for(var i=0;i<a.length;i++){{var c=String(a[i]).toLowerCase();if(c.indexOf('it')===0){{l='it';break}}if(c.indexOf('en')===0)break}}}}
location.replace(l+'/'+location.hash);}})();
</script>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#0C1626;color:#F2F6FC;font:17px/1.6 system-ui,sans-serif}}a{{color:#8CC8FF;margin:0 10px}}</style>
</head>
<body><p><a href="it/" hreflang="it">Italiano</a> <a href="en/" hreflang="en">English</a></p></body>
</html>
''')
write(f'{OUT}/404.html', '''<!DOCTYPE html>
<html lang="it">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DM Solutions | Pagina non trovata</title>
<meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;text-align:center;background:#0C1626;color:#F2F6FC;font:17px/1.6 system-ui,sans-serif;padding:24px}h1{font-size:28px;margin:0 0 8px}p{color:#B5C3D9;margin:0 0 6px}a{color:#8CC8FF}</style></head>
<body><main><h1>Pagina non trovata</h1><p>Questa pagina non esiste. <a href="/it/">Torna alla home</a></p><p lang="en">This page does not exist. <a href="/en/">Back to the home page</a></p></main></body>
</html>
''')
write(f'{OUT}/robots.txt', 'User-agent: *\nAllow: /\n' + (f'Sitemap: {SITE_URL}/sitemap.xml\n' if SITE_URL else ''))
if SITE_URL:
    urls = ''.join(f'''  <url><loc>{SITE_URL}/{l}/</loc>
    <xhtml:link rel="alternate" hreflang="it" href="{SITE_URL}/it/"/>
    <xhtml:link rel="alternate" hreflang="en" href="{SITE_URL}/en/"/>
  </url>
''' for l in ('it', 'en'))
    write(f'{OUT}/sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{urls}</urlset>\n')
print('built', OUT, 'SITE_URL=' + (SITE_URL or '(not set)'))

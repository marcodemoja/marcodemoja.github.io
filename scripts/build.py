"""Builds the static site from scripts/content.py.

Run from the repository root:  python3 scripts/build.py
Writes it/, en/, index.html (language picker), 404.html and sitemap.xml.
No dependencies beyond the Python standard library.
"""
import json
import os
import sys
from datetime import date
from html import escape

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://marcodemoja.github.io"
PAGES = ["home", "services", "cases", "method", "about", "contact"]
LANGS = ["it", "en"]
TODAY = date.today().isoformat()
ASSET_VERSION = "1"

ICON_MENU = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&amp;family=IBM+Plex+Sans:wght@400;500;600&amp;display=swap">')


def path(lang, page, anchor=""):
    slug = C.SLUGS[lang][page]
    return f"/{lang}/" + (f"{slug}/" if slug else "") + (f"#{anchor}" if anchor else "")


def url(lang, page):
    return SITE + path(lang, page)


def other(lang):
    return "en" if lang == "it" else "it"


def tag_label(lang, kind):
    return dict(zip(["code", "ai", "people"], C.UI[lang]["legend"]))[kind]


# ---------- shared parts ----------

def head(lang, page, extra_ld=None):
    title, desc = C.META[lang][page]
    alt = "".join(f'<link rel="alternate" hreflang="{l}" href="{url(l, page)}">' for l in LANGS)
    alt += f'<link rel="alternate" hreflang="x-default" href="{SITE}/">'
    ld = [ld_org(lang)]
    if page != "home":
        ld.append(ld_breadcrumb(lang, page))
    if extra_ld:
        ld.append(extra_ld)
    ld_html = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="author" content="{C.PERSON}">
<link rel="canonical" href="{url(lang, page)}">
{alt}
<meta name="theme-color" content="#0d1320">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{C.BRAND}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(desc)}">
<meta property="og:url" content="{url(lang, page)}">
<meta property="og:image" content="{SITE}/assets/og.png">
<meta property="og:locale" content="{C.UI[lang]['locale']}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v={ASSET_VERSION}">
{ld_html}
</head>
<body>
"""


def header(lang, page):
    ui = C.UI[lang]
    links = []
    for p in ["services", "cases", "method", "about"]:
        cur = ' aria-current="page"' if p == page else ""
        links.append(f'<a href="{path(lang, p)}"{cur}>{ui["nav"][p]}</a>')
    menu_links = "".join(links) + (f'<a href="{path(lang, "contact")}"' + (' aria-current="page"' if page == "contact" else "") + f'>{ui["nav"]["contact"]}</a>')
    o = other(lang)
    return f"""<a class="skip" href="#main">{ui['skip']}</a>
<header class="topbar">
<div class="wrap">
<a class="brand" href="{path(lang, 'home')}" aria-label="{C.BRAND}, {ui['home']}">dm.solutions<span>/</span></a>
<nav class="nav" aria-label="{ui['menu']}">{''.join(links)}</nav>
<a class="lang" href="{path(o, page)}" hreflang="{o}" lang="{o}" data-lang="{o}" aria-label="{C.UI[lang]['lang_label']}">{ui['lang_short']}</a>
<a class="btn btn-primary" href="{path(lang, 'contact')}">{ui['cta']}</a>
<details class="menu">
<summary aria-label="{ui['menu']}">{ICON_MENU}</summary>
<nav class="menu-panel" aria-label="{ui['menu']}">{menu_links}</nav>
</details>
</div>
</header>
<main id="main">
"""


def cta_band(lang):
    ui = C.UI[lang]
    return f"""<section class="section"><div class="wrap">
<div class="cta">
<div><h2>{ui['cta_title']}</h2><p>{ui['cta_text']}</p></div>
<a class="btn btn-primary btn-lg" href="{path(lang, 'contact')}">{ui['cta_long']}</a>
</div>
</div></section>
"""


def footer(lang):
    ui = C.UI[lang]
    nav = "".join(f'<a href="{path(lang, p)}">{ui["nav"][p]}</a>' for p in ["services", "cases", "method", "about", "contact"])
    return f"""</main>
<footer class="footer">
<div class="wrap">
<p>© {date.today().year} {C.BRAND} · {C.PERSON}. {ui['footer']}</p>
<nav aria-label="Footer">{nav}<a href="{C.CONTACT['linkedin']}" rel="me noopener">LinkedIn</a><a href="{C.CONTACT['github']}" rel="me noopener">GitHub</a></nav>
</div>
</footer>
<script>document.querySelectorAll('[data-lang]').forEach(function(a){{a.addEventListener('click',function(){{try{{localStorage.setItem('lang',a.dataset.lang)}}catch(e){{}}}})}});</script>
</body>
</html>
"""


def page_hero(comment, h1, lead):
    return f"""<section class="page-hero"><div class="wrap">
<span class="comment">{comment}</span>
<h1>{h1}</h1>
<p class="lead">{lead}</p>
</div></section>
"""


def mix_bar(lang, mix):
    parts = "".join(f'<span class="m-{k}" style="flex:{v}"></span>' for k, v in mix.items() if v)
    # The bar is an at-a-glance estimate, so the caption names the parts without exact percentages.
    caption = " · ".join(tag_label(lang, k) for k, v in sorted(mix.items(), key=lambda kv: -kv[1]) if v)
    return f'<div class="mix" aria-hidden="true">{parts}</div><span class="mix-caption">{caption}</span>'


def legend(lang):
    items = "".join(f'<li class="k k-{k}">{tag_label(lang, k)}</li>' for k in ["code", "ai", "people"])
    return f'<ul class="legend">{items}</ul>'


# ---------- structured data ----------

def ld_person(lang):
    return {
        "@type": "Person", "@id": SITE + "/#marco", "name": C.PERSON, "url": url(lang, "about"),
        "jobTitle": "Software engineer, AI and process automation",
        "sameAs": [C.CONTACT["linkedin"], C.CONTACT["github"]],
        "knowsLanguage": ["it", "en"],
        "hasCredential": [{"@type": "EducationalOccupationalCredential", "name": n, "recognizedBy": {"@type": "Organization", "name": o}} for n, o, _ in C.CERTS],
    }


def ld_org(lang):
    return {
        "@context": "https://schema.org", "@type": "ProfessionalService", "@id": SITE + "/#dm-solutions",
        "name": C.BRAND, "url": url(lang, "home"), "image": SITE + "/assets/og.png",
        "description": C.META[lang]["home"][1], "areaServed": ["IT", "EU"], "availableLanguage": ["it", "en"],
        "address": {"@type": "PostalAddress", "addressCountry": "IT"},
        "founder": ld_person(lang),
        "knowsAbout": ["Process automation", "AI agents", "LLM evaluation", "Workflow automation", "Software engineering"],
        "hasOfferCatalog": {"@type": "OfferCatalog", "name": C.UI[lang]["nav"]["services"],
                            "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s["title"], "description": s["short"]}} for s in C.SERVICES[lang]]},
    }


def ld_breadcrumb(lang, page):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": C.UI[lang]["home"], "item": url(lang, "home")},
        {"@type": "ListItem", "position": 2, "name": C.UI[lang]["nav"][page], "item": url(lang, page)}]}


# ---------- pages ----------

def page_home(lang):
    t, ui = C.HOME[lang], C.UI[lang]
    nodes = []
    for i, (kind, text) in enumerate(t["flow"]):
        if i:
            nodes.append('<li class="arrow" aria-hidden="true">→</li>')
        nodes.append(f'<li class="node node-{kind}"><span class="tag">0{i + 1} · {tag_label(lang, kind)}</span><span>{text}</span></li>')
    trust = "".join(f"<span>{n}</span>" for n in C.TRUST)
    problems = "".join(f'<div class="card"><h3>{h}</h3><p>{p}</p></div>' for h, p in t["problems"])
    services = "".join(
        f'<div class="card card-link"><span class="card-meta">{s["tag"]}</span><h3>{s["title"]}</h3><p>{s["short"]}</p>'
        f'<a class="more" href="{path(lang, "services", s["id"])}">{s["title"]} →</a></div>' for s in C.SERVICES[lang])
    steps = "".join(
        f'<div class="step step-{k}"><span class="num">0{i + 1}</span><h3>{h}</h3><p>{p}</p></div>'
        for i, (k, h, p, _) in enumerate(C.METHOD_STEPS[lang]))
    cases = "".join(
        f'<div class="card card-link"><span class="card-meta">{c["meta"]}</span><h3>{c["title"]}</h3>{mix_bar(lang, c["mix"])}<p>{c["short"]}</p>'
        f'<a class="more" href="{path(lang, "cases", c["id"])}">{ui["read_case"]} →</a></div>' for c in C.CASES[lang][:3])
    stats = "".join(f'<div class="stat"><b>{b}</b><span>{s}</span></div>' for b, s in C.STATS[lang])
    return f"""<section class="hero"><div class="wrap">
<span class="comment">{t['comment']}</span>
<h1>{t['h1']}</h1>
<p class="lead">{t['lead']}</p>
<div class="actions"><a class="btn btn-primary btn-lg" href="{path(lang, 'contact')}">{ui['cta_long']}</a><a class="btn btn-outline btn-lg" href="{path(lang, 'cases')}">{t['secondary']}</a></div>
</div></section>
<section aria-label="{t['diagram_title']}"><div class="wrap">
<figure class="diagram" style="margin:0">
<figcaption class="comment">{t['diagram_title']}</figcaption>
{legend(lang)}
<ol class="flow">{''.join(nodes)}</ol>
</figure>
</div></section>
<section class="trust" style="margin-top:56px;border-block:1px solid var(--line)"><div class="wrap"><span class="comment">{t['trust']}</span>{trust}</div></section>
<section class="section"><div class="wrap">
<div class="section-head"><h2>{t['problems_title']}</h2></div>
<div class="grid grid-3">{problems}</div>
</div></section>
<section class="section band"><div class="wrap">
<div class="section-head"><h2>{t['services_title']}</h2><p class="lead">{t['services_lead']}</p></div>
<div class="grid">{services}</div>
</div></section>
<section class="section"><div class="wrap">
<div class="section-head"><h2>{t['method_title']}</h2></div>
<div class="grid">{steps}</div>
<p style="margin-top:32px"><a href="{path(lang, 'method')}">{t['method_link']} →</a></p>
</div></section>
<section class="section band"><div class="wrap">
<div class="section-head"><h2>{t['cases_title']}</h2><p class="lead">{t['cases_lead']}</p></div>
<div class="grid grid-3">{cases}</div>
<p style="margin-top:32px"><a href="{path(lang, 'cases')}">{t['cases_link']} →</a></p>
</div></section>
<section class="section"><div class="wrap">
<div class="section-head"><h2>{t['about_title']}</h2><p class="lead">{t['about_text']}</p></div>
<div class="stats">{stats}</div>
<p style="margin-top:32px"><a href="{path(lang, 'about')}">{t['about_link']} →</a></p>
</div></section>
""" + cta_band(lang)


def page_services(lang):
    t = C.SERVICES_PAGE[lang]
    blocks = []
    for s in C.SERVICES[lang]:
        get = "".join(f"<li>{g}</li>" for g in s["get"])
        blocks.append(f"""<article class="case" id="{s['id']}">
<span class="card-meta">{s['tag']}</span>
<h2>{s['title']}</h2>
<p class="lead">{s['short']} {s['text']}</p>
<div class="case-cols">
<div><h3>{t['get']}</h3><ul class="bullets">{get}</ul></div>
<div><h3>{t['fit']}</h3><p class="muted">{s['fit']}</p></div>
</div>
</article>""")
    return page_hero(t["comment"], t["h1"], t["lead"]) + f'<section class="section"><div class="wrap">{"".join(blocks)}</div></section>' + cta_band(lang)


def page_cases(lang):
    t = C.CASES_PAGE[lang]
    blocks = []
    for c in C.CASES[lang]:
        split = "".join(f'<li><span class="tag k-{k}">{tag_label(lang, k)}</span><span>{x}</span></li>' for k, x in c["split"])
        results = "".join(f"<li>{r}</li>" for r in c["results"])
        tech = "".join(f"<li>{x}</li>" for x in c["tech"])
        blocks.append(f"""<article class="case" id="{c['id']}">
<span class="card-meta">{c['meta']}</span>
<h2>{c['title']}</h2>
<div style="max-width:520px;display:flex;flex-direction:column;gap:6px">{mix_bar(lang, c['mix'])}</div>
<div class="case-cols">
<div><h3>{t['problem']}</h3><p class="muted">{c['problem']}</p></div>
<div><h3>{t['split']}</h3><ul class="split">{split}</ul></div>
<div><h3>{t['results']}</h3><ul class="bullets">{results}</ul></div>
</div>
<div><h3 class="card-meta" style="font-size:.875rem;margin-bottom:8px">{t['tech']}</h3><ul class="tags">{tech}</ul></div>
</article>""")
    return page_hero(t["comment"], t["h1"], t["lead"]) + f'<section class="section"><div class="wrap">{"".join(blocks)}</div></section>' + cta_band(lang)


def page_method(lang):
    t = C.METHOD_PAGE[lang]
    steps = "".join(
        f'<div class="step step-{k}"><span class="num">0{i + 1}</span><h3>{h}</h3><p><strong>{p}</strong></p><p>{long}</p></div>'
        for i, (k, h, p, long) in enumerate(C.METHOD_STEPS[lang]))
    faq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in t["faq"])
    return (page_hero(t["comment"], t["h1"], t["lead"])
            + f'<section class="section"><div class="wrap"><div class="grid">{steps}</div></div></section>'
            + f'<section class="section band"><div class="wrap"><div class="section-head"><h2>{t["faq_title"]}</h2></div><div class="faq">{faq}</div></div></section>'
            + cta_band(lang))


def page_about(lang):
    t = C.ABOUT_PAGE[lang]
    story = "".join(f'<p class="muted" style="max-width:68ch">{p}</p>' for p in t["story"])
    exp = "".join(f"<div><dt>{role}</dt><dd><span class=\"card-meta\">{years}</span><br>{note}</dd></div>" for years, role, note in t["exp"])
    certs = "".join(f"<li>{n} · {o} ({y})</li>" for n, o, y in C.CERTS)
    stats = "".join(f'<div class="stat"><b>{b}</b><span>{s}</span></div>' for b, s in C.STATS[lang])
    return (page_hero(t["comment"], t["h1"], t["lead"])
            + f'<section class="section" style="padding-top:32px"><div class="wrap" style="display:flex;flex-direction:column;gap:20px">{story}</div></section>'
            + f'<section class="section band"><div class="wrap"><div class="stats">{stats}</div></div></section>'
            + f'<section class="section"><div class="wrap"><div class="section-head"><h2>{t["exp_title"]}</h2></div><dl class="facts">{exp}</dl></div></section>'
            + f'<section class="section" style="padding-top:0"><div class="wrap"><div class="case-cols">'
              f'<div><h2 style="font-size:1.5rem;margin-bottom:16px">{t["cert_title"]}</h2><ul class="bullets">{certs}</ul></div>'
              f'<div><h2 style="font-size:1.5rem;margin-bottom:16px">{t["lang_title"]}</h2><p class="muted">{t["langs"]}</p></div></div></div></section>'
            + cta_band(lang))


def page_contact(lang):
    t = C.CONTACT_PAGE[lang]
    steps = "".join(f'<div class="step"><span class="num">0{i + 1}</span><h3>{h}</h3><p>{p}</p></div>' for i, (h, p) in enumerate(t["steps"]))
    cards = []
    if C.CONTACT["booking"]:
        cards.append(f'<div class="card"><h3>{t["booking"]}</h3><p>{t["booking_text"]}</p><a class="btn btn-primary" href="{escape(C.CONTACT["booking"])}" rel="noopener">{C.UI[lang]["cta"]}</a></div>')
    if C.CONTACT["email"]:
        e = escape(C.CONTACT["email"])
        cards.append(f'<div class="card"><h3>{t["email"]}</h3><p><a href="mailto:{e}">{e}</a></p></div>')
    cards.append(f'<div class="card"><h3>{t["linkedin"]}</h3><p>{t["linkedin_text"]}</p><a class="btn btn-primary" href="{C.CONTACT["linkedin"]}" rel="me noopener">LinkedIn →</a></div>')
    cards.append(f'<div class="card"><h3>{t["github"]}</h3><p>{t["github_text"]}</p><a class="btn btn-outline" href="{C.CONTACT["github"]}" rel="me noopener">GitHub →</a></div>')
    return (page_hero(t["comment"], t["h1"], t["lead"])
            + f'<section class="section" style="padding-top:40px"><div class="wrap"><div class="section-head"><h2>{t["channels_title"]}</h2></div><div class="contact">{"".join(cards)}</div></div></section>'
            + f'<section class="section band"><div class="wrap"><div class="section-head"><h2>{t["steps_title"]}</h2></div><div class="grid grid-3">{steps}</div></div></section>')


RENDER = {"home": page_home, "services": page_services, "cases": page_cases, "method": page_method, "about": page_about, "contact": page_contact}


def write(rel, text):
    full = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text)


def build_root():
    alt = "".join(f'<link rel="alternate" hreflang="{l}" href="{url(l, "home")}">' for l in LANGS)
    write("index.html", f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DM Solutions · Marco De Moja</title>
<meta name="description" content="{escape(C.META['en']['home'][1])}">
<link rel="canonical" href="{SITE}/">
{alt}<link rel="alternate" hreflang="x-default" href="{SITE}/">
<meta name="theme-color" content="#0d1320">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<script>
(function () {{
  var pick = null;
  try {{ pick = localStorage.getItem('lang'); }} catch (e) {{}}
  if (pick !== 'it' && pick !== 'en') {{
    var langs = navigator.languages || [navigator.language || 'en'];
    pick = 'en';
    for (var i = 0; i < langs.length; i++) {{
      var l = String(langs[i]).toLowerCase();
      if (l.indexOf('it') === 0) {{ pick = 'it'; break; }}
      if (l.indexOf('en') === 0) {{ break; }}
    }}
  }}
  location.replace('/' + pick + '/' + location.hash);
}})();
</script>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d1320;color:#e6eaf2;font:16px/1.6 system-ui,sans-serif;text-align:center;padding:24px}}a{{color:#7cc4fa;display:inline-block;padding:12px 16px}}</style>
</head>
<body>
<main>
<h1 style="font-weight:600">DM Solutions</h1>
<p><a href="/it/" hreflang="it" lang="it">Italiano</a> · <a href="/en/" hreflang="en" lang="en">English</a></p>
</main>
</body>
</html>
""")


def build_404():
    it, en = C.NOT_FOUND["it"], C.NOT_FOUND["en"]
    write("404.html", f"""<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{it[0]} · DM Solutions</title>
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css?v={ASSET_VERSION}">
</head>
<body>
<main class="wrap" style="min-height:100vh;display:flex;flex-direction:column;justify-content:center;gap:16px">
<span class="comment">// 404</span>
<h1>{it[0]}</h1>
<p class="lead">{it[1]}</p>
<p><a class="btn btn-primary btn-lg" href="/it/">{it[2]}</a></p>
<p class="muted" lang="en" style="margin-top:24px">{en[0]}. <a href="/en/">{en[2]}</a></p>
</main>
</body>
</html>
""")


def build_sitemap():
    rows = []
    for p in PAGES:
        for l in LANGS:
            alts = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{x}" href="{url(x, p)}"/>' for x in LANGS)
            alts += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/"/>' if p == "home" else ""
            rows.append(f"  <url>\n    <loc>{url(l, p)}</loc>\n    <lastmod>{TODAY}</lastmod>{alts}\n  </url>")
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
          + "\n".join(rows) + "\n</urlset>\n")


def main():
    for lang in LANGS:
        for p in PAGES:
            html = head(lang, p) + header(lang, p) + RENDER[p](lang) + footer(lang)
            slug = C.SLUGS[lang][p]
            write(os.path.join(lang, slug, "index.html") if slug else os.path.join(lang, "index.html"), html)
    build_root()
    build_404()
    build_sitemap()
    print("Built", len(LANGS) * len(PAGES), "pages")


if __name__ == "__main__":
    main()

"""Makes the pages of the site from template.html and news.json: the home page, one page per year (2026/), one per month (2026/12/), one per day inside its month (2026/12/25/) and the sitemap.

Run it after every change: python3 build.py (and cards.py before it, for the preview images)
Every page has its news in the HTML, so search engines can read it without running the script.
"""
import json
import re
from datetime import date, datetime
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
from zlib import crc32
from zoneinfo import ZoneInfo

SITE = "https://small-paper.com/"  # the only place with the address: change it here when the site moves
HERE = Path(__file__).parent
MAIN = [("world", "World"), ("ukraine", "Ukraine"), ("ai", "AI"), ("climate", "Climate")]
LIMIT = 355  # the longest paragraph of a day, in characters; the same number is in template.html
HOME_TITLE = "World news today in simple words | Small Paper"
HOME_TEXT = "The main world news today in one short paragraph: the world, Ukraine, AI and climate, in simple words and with sources. Updated four times a day."
ABOUT_TITLE = "About Small Paper: world news in simple words"
ABOUT_TEXT = "Small Paper tells the main world news in simple words, four times a day. How the site works, who writes the stories and where the facts come from."
ABOUT = ["Small Paper tells the main world news in simple words. Each day has one short paragraph and a few stories about the world, Ukraine, AI and climate, with a video, a song and something new to watch or play.",
         "The news is updated four times a day, at about 8:00, 12:00, 16:00 and 20:00, Madrid time.",
         "AI collects and writes the stories from published articles. Every story links to its sources, so you can read more and check the facts. AI can make mistakes."]
STATS_TITLE = "The world in numbers today: prices, AI, climate, war | Small Paper"
STATS_TEXT = "The main numbers of the world on one page, with their sources: crypto, economy, AI, climate, the war in Ukraine and people. Updated every day."
START = "2026-12-25T11:14:00Z"  # the site went online; the days before were added then, so this is their real publishing time


OLD = ("2026-11-26", "2026-12-26")  # days in this range had pages at /2026-12-25/, and December at /2026-12/: these addresses lead to the new ones


def look(day, looks):
    """The background of a day, month or year: the same choice as lookOf() in looks.js."""
    found = re.findall(r'\{id:"(\w+)",mood:"(\w+)"', (HERE / "looks.js").read_text())
    if looks.get(day) in [x for x, _ in found]:
        return looks[day]
    neutral = [x for x, mood in found if mood == "neutral"]
    first = date.fromisoformat((day + "-01-01")[:10])
    i = (first - date(1970, 1, 1)).days * 7919 % len(neutral)
    before = date.fromordinal(first.toordinal() - 1).isoformat()
    return neutral[(i + 1) % len(neutral)] if looks.get(before) == neutral[i] else neutral[i]


def folder(day):
    """2026/12/25 for a day, 2026/12 for a month, 2026 for a year: the folder of its page and its address."""
    return day.replace("-", "/")


def story(x, label="", way=""):
    """way: the way to the home page, only in a month or a year, where a story links to the day or month it comes from."""
    tag = "h3" if label else "h4"
    head = f"<{tag}>" + (f"<span>{label}</span> " if label else "") + f"<b>{escape(x.get('short') or x['line'])}</b></{tag}>"
    more = f"<p>{escape(x['why'])}</p>" if x.get("why") else ""
    if way and x.get("from"):
        d = date.fromisoformat((x["from"] + "-01")[:10])
        more += f'<a href="{way}{folder(x["from"])}/" data-day="{x["from"]}">{f"{d.day} " if is_day(x["from"]) else ""}{d:%B}</a>'
    more += "".join(f'<a href="{escape(l["url"])}" target="_blank" rel="noopener">{escape(l["name"])}</a>'
                    for l in x["links"] if l["url"].startswith("https://"))
    return (f'<details{" class=" + chr(34) + "main" + chr(34) if label else ""} data-id="{escape(x["day"] + x["line"])}"'
            f' name="{x["day"]}{"" if label else "rest"}">'
            f'<summary>{head}</summary><div class="more">{more}</div></details>')


def ask(day, x):
    """The most important question of the day or month, with the answer inside the unfolded row."""
    return (f'<details class="main ask" data-id="{day}question" name="{day}"><summary><h3><span>Question</span> <b>{escape(x["short"])}</b></h3></summary>'
            f'<div class="more"><p>{escape(x["a"])}</p></div></details>')


def pick(day, kind, name, x):
    """The video, the music or the release of a day. The link to it is inside the unfolded row."""
    host = re.sub(r"^www\.", "", urlsplit(x["url"]).hostname)
    label = ("Listen" if kind == "music" else "Watch") + " on YouTube" if host == "youtube.com" else f"Open {host}"
    short = escape(x.get("short") or x["title"])
    return (f'<details class="main pick" data-id="{day}{kind}" name="{day}"><summary><h3><span>{name}</span> <b>{short}</b></h3></summary>'
            '<div class="more">' + (f'<p>{escape(x["about"])}</p>' if x.get("about") else "") + (f'<p>From {escape(x["by"])}</p>' if x.get("by") else "")
            + f'<a href="{escape(x["url"])}" target="_blank" rel="noopener">{label}</a></div></details>')


def section(day, stories, head, text, question, picks, soon, at, way):
    """One day, month or year. at: when it last changed. head: the headline, the only h1 of the page. question: the first line. picks: its video, music and release. soon: nothing has happened yet, only what is expected. way: the way to the home page."""
    when = datetime.fromisoformat(at.replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Madrid"))
    out, used = f'<p class="when" data-at="{at}">Updated {when.day} {when:%B}</p>', []  # the script says how long ago
    out += f"<h1>{escape(head)}</h1>" if head else ""
    out += f'<p class="sum">{escape(cut(text, LIMIT))}</p>' if text else ""
    out += '<div class="block"><h2 class="sr">Main of the ' + scale(day) + "</h2>"
    out += ask(day, question) if question else ""
    for kind, name in [("video", "Video"), ("music", "Music"), ("release", "Release")]:
        if (x := picks.get(kind)) and x["url"].startswith("https://"):
            out += pick(day, kind, name, x)
    for group, name in MAIN:
        x = next((x for x in stories if x["main"] and x["group"] == group), None)
        if x:
            used.append(x)
            out += story(x, name, "" if is_day(day) else way)
    rest = [x for x in stories if x not in used]
    if rest:
        out += (f'<details class="rest" data-id="{day}rest" name="{day}"><summary><h3><span>{"Also" if soon else "Other news" if used else "News"}</span> '
                f'<b>{len(rest)}{" more" if soon else " story" if len(rest) == 1 else " stories"}</b></h3></summary><div>'
                + "".join(story(x, "", "" if is_day(day) else way) for x in rest) + "</div></details>")
    return f"<section>{out}</div></section>"


def scale(day):
    """What a key of news.json stands for: "2026", "2026-12" or "2026-12-25"."""
    return {4: "year", 7: "month", 10: "day"}[len(day)]


def is_day(day):
    return scale(day) == "day"


def long_date(day, weekday=False):
    """25 December 2026, December 2026 for a month, 2026 for a year."""
    if scale(day) == "year":
        return day
    if scale(day) == "month":
        return f"{date.fromisoformat(day + '-01'):%B %Y}"
    d = date.fromisoformat(day)
    return f"{d:%A}, " * weekday + f"{d.day} {d:%B %Y}"


def cut(text, size):
    """The first whole sentences that fit into this many characters."""
    out = ""
    for part in re.findall(r".+?[.!?](?= |$)", text) or [text]:
        if out and len(out) + 1 + len(part.strip()) > size:
            break
        out += (" " if out else "") + part.strip()
    return out


def image(day=""):
    """The address of the preview image that cards.py drew. The number at the end changes with the image, so that no old copy is shown."""
    path = f"{folder(day)}/card.jpg" if day and (HERE / folder(day) / "card.jpg").exists() else "card.jpg"
    return f"{SITE}{path}?v={crc32((HERE / path).read_bytes()):08x}"


def schema(day, title, head, about, url, published, modified, soon, above, question):
    """What the page is, for search engines (schema.org). above: the year and the month of this page that have pages too. question: the question on the page, marked up as an FAQ."""
    maker = {"@type": "Organization", "@id": SITE + "#organization", "name": "Small Paper", "url": SITE,
             "logo": {"@type": "ImageObject", "url": SITE + "icon-512.png", "width": 512, "height": 512}}
    website = {"@type": "WebSite", "@id": SITE + "#website", "name": "Small Paper", "url": SITE, "description": HOME_TEXT,
               "inLanguage": "en", "publisher": {"@id": maker["@id"]}}
    if not day:
        graph = [website, maker, {"@type": "CollectionPage", "@id": url, "url": url, "name": title, "description": about, "inLanguage": "en",
                                  "dateModified": modified, "isPartOf": {"@id": website["@id"]}, "primaryImageOfPage": image()}]
    else:
        graph = [
            {"@type": "Article" if soon or not is_day(day) else "NewsArticle", "@id": url + "#article", "headline": head or title, "description": about, "image": [image(day)],
             "datePublished": published, "dateModified": modified, "inLanguage": "en", "isAccessibleForFree": True, "mainEntityOfPage": url,
             "author": {"@type": "Organization", "name": "Small Paper", "url": SITE + "about/"}, "publisher": {"@id": maker["@id"]}, "isPartOf": {"@id": website["@id"]}},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Small Paper", "item": SITE},
                *({"@type": "ListItem", "position": n, "name": long_date(k), "item": f"{SITE}{folder(k)}/"} for n, k in enumerate(above, 2)),
                {"@type": "ListItem", "position": 2 + len(above), "name": long_date(day), "item": url}]},
            website, maker]
    if question:
        graph.append({"@type": "FAQPage", "@id": url + "#question", "url": url, "inLanguage": "en", "isPartOf": {"@id": website["@id"]}, "mainEntity": [
            {"@type": "Question", "name": question["short"], "acceptedAnswer": {"@type": "Answer", "text": question["a"]}}]})
    text = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("<", "\\u003c")
    return f'<script type="application/ld+json">{text}</script>\n'


def numbers(stats):
    """All numbers of the running line by topic, for the page stats/."""
    groups = {}
    for x in stats["items"]:
        # The full invasion began on 24 February 2022, which counts as day 1.
        value = f"{(datetime.now(ZoneInfo('Europe/Kyiv')).date() - date(2022, 2, 24)).days + 1:,}" if x.get("auto") == "war-day" else x.get("value")
        if not value:
            continue
        arrow = {"up": "↑", "down": "↓"}.get(x.get("move"), "")
        before = f' title="Before: {escape(x["was"])}"' if arrow and x.get("was") else ""
        sign = f'<i class="move" role="img" aria-label="{x["move"]}"{before}>{arrow}</i>' if arrow else '<i class="move"></i>'
        row = f'<span>{escape(x["label"])}</span><b>{escape(value)}{sign}</b>'
        link = x.get("url", "").startswith("https://")
        groups.setdefault(x.get("group") or "Other", []).append(f'<a href="{escape(x["url"])}" target="_blank" rel="noopener">{row}</a>' if link else f"<p>{row}</p>")
    return '<div class="nums">' + "".join(f"<section><h2>{escape(g)}</h2>{''.join(rows)}</section>" for g, rows in groups.items()) + "</div>"


def script(name, way):
    """A script of the background. The number at the end changes with the file, so that no old copy is used."""
    return f'<script src="{way}{name}?v={crc32((HERE / name).read_bytes()):08x}">'


def plain(template, title, meta, head, rows, way, back=""):
    """A page without news: the look comes from template.html, the script stays out. These pages are always dark, with a background of their own ("night" in looks.js)."""
    top = template[:template.index("</head>")]
    top = re.sub(r'<meta name="(claude:search|robots|description)".*?>\n', "", top).replace("<title>Small Paper</title>\n", f"<title>{escape(title)}</title>\n{meta}")
    icons = f'<link rel="icon" href="{way}favicon.ico" sizes="48x48">\n<link rel="apple-touch-icon" href="{way}apple-touch-icon.png">\n'
    top = top.replace('<html lang="en">', '<html lang="en" data-theme="dark" data-wear="night">')
    night = script("looks.js", way) + "</script>" + script("sky.js", way) + "</script>"
    icons += '<meta name="theme-color" content="#121212">\n'
    return (f'{top}{icons}</head><body><main>\n<div id="top"><header><p class="logo"><a href="{way}">Small Paper</a></p>'
            f'<div class="links"><a id="about" href="{way}about/">About</a></div></header></div>\n'
            f'<div id="view"><section class="plain">{back}<h1>{escape(head)}</h1>{"".join(x if x.startswith("<") else f"<p>{x}</p>" for x in rows)}</section></div>\n</main>{night}</body></html>\n')


def extra(template, name, kind, title, text, head, rows, modified="", back=""):
    """A page beside the news, one folder below the home page: about/ and stats/."""
    url = f"{SITE}{name}/"
    graph = json.dumps({"@context": "https://schema.org", "@graph": [
        {"@type": kind, "@id": url, "url": url, "name": title, "description": text, "inLanguage": "en", "isPartOf": {"@id": SITE + "#website"}, **({"dateModified": modified} if modified else {})},
        {"@type": "WebSite", "@id": SITE + "#website", "name": "Small Paper", "url": SITE, "publisher": {"@id": SITE + "#organization"}},
        {"@type": "Organization", "@id": SITE + "#organization", "name": "Small Paper", "url": SITE, "logo": SITE + "icon-512.png"}]})
    meta = (f'<meta name="description" content="{escape(text)}">\n<link rel="canonical" href="{url}">\n<meta name="robots" content="index,follow">\n'
            + "".join(f'<meta property="og:{k}" content="{escape(v)}">\n' for k, v in [("site_name", "Small Paper"), ("type", "website"), ("title", title),
                      ("description", text), ("url", url), ("image", image())])
            + f'<meta name="twitter:card" content="summary_large_image">\n<script type="application/ld+json">{graph}</script>\n')
    (HERE / name).mkdir(exist_ok=True)
    (HERE / name / "index.html").write_text(plain(template, title, meta, head, rows, "../", back))


def moved(old, url):
    """A page that only leads to another address. GitHub Pages has no other way, and search engines read it as a permanent move."""
    (HERE / old).mkdir(exist_ok=True)
    (HERE / old / "index.html").write_text(f'''<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><title>Small Paper</title>
<link rel="canonical" href="{url}">
<meta http-equiv="refresh" content="0; url={url}">
<p><a href="{url}">This page is now at {url}</a></p></html>
''')


def main():
    template = (HERE / "template.html").read_text()
    news = json.loads((HERE / "news.json").read_text())
    texts, heads, days = news["days"], news.get("heads", {}), {}
    for x in sorted(sorted(news["stories"], key=lambda x: x["n"]), key=lambda x: (x["day"], x["at"]), reverse=True):
        days.setdefault(x["day"], []).append(x)
    # A reversed stable sort keeps equal items in their old order, so n still counts up inside one update.
    newest, ahead, expected = next(iter(days)), "", news.get("tomorrow") or {}
    if expected.get("items") and expected["day"] > newest:
        ahead = expected["day"]
        texts, heads = {**texts, ahead: expected["text"]}, {**heads, ahead: "What to expect tomorrow"}
        news.setdefault("picks", {})[ahead] = expected.get("picks", {})
        days = {ahead: [{**x, "day": ahead, "at": news["stats"]["at"]} for x in sorted(expected["items"], key=lambda x: x["n"])], **days}
    months = {k: news.get("months", {})[k] for k in sorted(news.get("months", {}), reverse=True)}
    order, picks, questions = list(days), news.get("picks", {}), news.get("questions", {})
    changed = {d: news.get("updated", {}).get(d) or max(x["at"] for x in days[d]) for d in order}
    for k, x in months.items():  # a month or a year has the same parts as a day
        texts[k], picks[k], changed[k] = x["text"], x.get("picks", {}), news["updated"][k]
        heads[k] = "What to expect in " + (k if scale(k) == "year" else f"{date.fromisoformat(k + '-01'):%B}") if x.get("ahead") else x["head"]
        days[k] = [{**s, "day": k, "at": ""} for s in sorted(x["items"], key=lambda s: s["n"])]
    soon = {ahead, *(k for k, x in months.items() if x.get("ahead"))}

    def other(day):
        """The links to the same time in the other scales: words, address. The script has the same rules."""
        for name, size in (("day", 10), ("month", 7), ("year", 4)):
            if name == scale(day):
                continue
            if len(day) > size:
                to = day[:size]
            else:
                near = [k for k in [*order, *months] if scale(k) == name and k.startswith(day)]
                to = next((k for k in near if k not in soon), near[-1] if near else newest[:size])
            if to in days:
                yield name, to

    def page(day, home):
        way = "./" if home else "../" * (day.count("-") + 1)
        words = news.get("seo", {}).get(day, {})
        title = (f"What to expect {'on' if is_day(day) else 'in'} " if day in soon else "World news ") + long_date(day) + (f": {words['topics']}" if words else "")
        about = words.get("text") or cut(texts.get(day) or days[day][0]["line"], 155)
        url = f"{SITE}{folder(day)}/"
        if home:
            title, about, url = HOME_TITLE, HOME_TEXT, SITE
        published = min(changed[day], news["stats"]["at"]) if day == ahead or not is_day(day) else max(START, min(x["at"] for x in days[day]))
        modified = max(published, changed[day])
        row = order if is_day(day) else [k for k in months if scale(k) == scale(day)]  # the pages before and after this one
        at = row.index(day)
        links = [("prev", row[at + 1])] if at + 1 < len(row) else []
        links += [("next", row[at - 1])] if at else []
        meta = f'<title>{escape(title)}</title>\n<meta name="description" content="{escape(about)}">\n<link rel="canonical" href="{url}">\n'
        meta += '<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">\n'
        picture = "Small Paper: " + ("World news in simple words" if home else title)
        og = [("og:site_name", "Small Paper"), ("og:locale", "en_GB"), ("og:type", "website" if home else "article"), ("og:title", title),
              ("og:description", about), ("og:url", url), ("og:image", image("" if home else day)), ("og:image:width", "1200"),
              ("og:image:height", "630"), ("og:image:alt", picture)]
        og += [] if home else [("article:published_time", published), ("article:modified_time", modified)]
        meta += "".join(f'<meta property="{k}" content="{escape(v)}">\n' for k, v in og)
        meta += '<meta name="twitter:card" content="summary_large_image">\n'
        meta += '<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme:light)">\n<meta name="theme-color" content="#121212" media="(prefers-color-scheme:dark)">\n'
        meta += (f'<link rel="icon" href="{way}favicon.ico" sizes="48x48">\n<link rel="icon" type="image/png" href="{way}favicon-96.png" sizes="96x96">\n'
                 f'<link rel="apple-touch-icon" href="{way}apple-touch-icon.png">\n<link rel="manifest" href="{way}site.webmanifest">\n')
        meta += "".join(f'<link rel="{rel}" href="{way}{folder(d)}/">\n' for rel, d in links)
        meta += schema("" if home else day, title, heads.get(day), about, url, published, modified, day in soon, [k for k in (day[:4], day[:7]) if k in months and k != day], questions.get(day))
        # All days and months as links, for search engines and in case news.json can't be loaded. The script draws the calendar here.
        every = "".join(f'<a href="{way}{folder(d)}/" aria-label="{long_date(d)}">{int(d[8:]) if d[8:] else long_date(d)}</a>' for d in [*order, *months])
        html = template
        for old, new in [
            ('<html lang="en">', f'<html lang="en" data-root="{way}" data-wear="{look(day, news.get("looks", {}))}"' + ("" if home else f' data-day="{day}" data-home="{escape(HOME_TITLE)}"') + ">"),
            ('<title>Small Paper</title>\n<meta name="robots" content="noindex">\n', meta),
            ('<a id="about" href="about/">', f'<a id="about" href="{way}about/">'),
            ('<a id="tick" href="stats/"', f'<a id="tick" href="{way}stats/"'),
            ('<p class="logo">Small Paper</p>', f'<p class="logo"><a href="{way}">Small Paper</a></p>'),
            *((f'<script src="{x}">', script(x, way)) for x in ("looks.js", "sky.js")),
            *((f'<a id="{name}" draggable="false" aria-label="Day {word}">',
               f'<a id="{name}" draggable="false" aria-label="{scale(day).capitalize()} {word}" ' + (f'href="{way}{folder(to[0])}/" data-day="{to[0]}">' if to else 'aria-disabled="true">'))
              for name, word, to in (("back", "before", row[at + 1:at + 2]), ("next", "after", row[at - 1:at]))),
            ('<p id="msg">Loading the news…</p>', '<p id="msg" hidden></p>'),
            ('aria-label="Choose a day" hidden>', 'aria-label="Choose a day">'),
            ('<span id="swap"></span>', '<span id="swap">' + "".join(f'<a href="{way}{folder(to)}/" data-day="{to}" aria-label="By {name}: {long_date(to)}">By {name}</a>' for name, to in other(day)) + "</span>"),
            ('<span id="day" aria-live="polite"></span>', f'<span id="day" aria-live="polite">{long_date(day, True)}</span>'),
            ('<div id="grid" class="day"></div>', f'<div id="grid" class="day">{every}</div>'),
            ('<div id="view"></div>', f'<div id="view" data-day="{day}">{section(day, days[day], heads.get(day, ""), texts.get(day, ""), questions.get(day), picks.get(day, {}), day in soon, changed[day], way)}</div>'),
        ]:
            assert html.count(old) == 1, f"template.html must have this exactly once: {old}"
            html = html.replace(old, new)
        html = re.sub(r'<meta name="claude:search".*?>\n', "", html)
        return html.replace('<meta name="description" content="The main world news, one short and simple line each.">\n', "")

    (HERE / "index.html").write_text(page(newest, True))
    for day in [*order, *months]:
        (HERE / folder(day)).mkdir(parents=True, exist_ok=True)
        (HERE / folder(day) / "index.html").write_text(page(day, False))
        if OLD[0] <= day <= OLD[1] or day == OLD[1][:7]:
            moved(day, f"{SITE}{folder(day)}/")
    extra(template, "about", "AboutPage", ABOUT_TITLE, ABOUT_TEXT, "About Small Paper", [escape(x) for x in ABOUT])
    stats = news["stats"]
    when = datetime.fromisoformat(stats["at"].replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Madrid"))
    extra(template, "stats", "CollectionPage", STATS_TITLE, STATS_TEXT, "The world in numbers",
          ['<p class="when">Updated {} {:%B, %H:%M} Madrid time</p>'.format(when.day, when), numbers(stats)], stats["at"], '<p class="back"><a href="../">Back to today</a></p>')
    # GitHub Pages shows 404.html for every unknown address, at any depth, so its links start at the root.
    (HERE / "404.html").write_text(plain(template, "Page not found | Small Paper", '<meta name="robots" content="noindex">\n', "This page does not exist",
                                         ['The address may be wrong, or the day has no news here.', '<a href="/" style="color:inherit;text-underline-offset:3px">Read today\'s news</a>'], "/"))
    urls = [(SITE, changed[newest])] + [(f"{SITE}{folder(d)}/", changed[d]) for d in [*order, *months]]
    (HERE / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{u}</loc><lastmod>{at}</lastmod></url>\n" for u, at in urls) + f"<url><loc>{SITE}stats/</loc><lastmod>{stats['at']}</lastmod></url>\n<url><loc>{SITE}about/</loc></url>\n" + "</urlset>\n")
    (HERE / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
    (HERE / "site.webmanifest").write_text(json.dumps({
        "name": "Small Paper", "short_name": "Small Paper", "description": HOME_TEXT, "lang": "en", "start_url": "./", "display": "browser",
        "background_color": "#ffffff", "theme_color": "#ffffff",
        "icons": [{"src": f"icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png"} for n in (192, 512)]}, indent=1) + "\n")
    print(f"{len(order) - bool(ahead)} days, {len(news['stories'])} stories, {sum(d in picks for d in order)} days with video, music and release, "
          + (f"expected: {ahead}" if ahead else "nothing expected") + f", months and years: {' '.join(months) or 'none'}")


if __name__ == "__main__":
    main()

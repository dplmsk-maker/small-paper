"""Makes the pages of the site from template.html and news.json: the home page, one page per day and the sitemap.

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
LIMIT = 450  # the longest paragraph of a day, in characters; the same number is in template.html
HOME_TITLE = "World news today in simple words | Small Paper"
HOME_TEXT = "The main world news today in one short paragraph: the world, Ukraine, AI and climate, in simple words and with sources. Updated twice a day."
START = "2026-12-25T11:14:00Z"  # the site went online; the days before were added then, so this is their real publishing time


def story(x, label=""):
    tag = "h3" if label else "h4"
    head = f"<{tag}>" + (f"<span>{label}</span> " if label else "") + f"<b>{escape(x.get('short') or x['line'])}</b></{tag}>"
    more = f'<p class="line">{escape(x["line"])}</p>' if x.get("short") else ""
    more += f"<p>{escape(x['why'])}</p>" if x.get("why") else ""
    more += "".join(f'<a href="{escape(l["url"])}" target="_blank" rel="noopener">{escape(l["name"])}</a>'
                    for l in x["links"] if l["url"].startswith("https://"))
    return (f'<details{" class=" + chr(34) + "main" + chr(34) if label else ""} data-id="{escape(x["day"] + x["line"])}"'
            f' name="{x["day"]}{"" if label else "rest"}">'
            f'<summary>{head}</summary><div class="more">{more}</div></details>')


def pick(day, kind, name, x):
    """The video, the music or the release of a day. The link to it is inside the unfolded row."""
    host = re.sub(r"^www\.", "", urlsplit(x["url"]).hostname)
    label = ("Listen" if kind == "music" else "Watch") + " on YouTube" if host == "youtube.com" else f"Open {host}"
    title, short = escape(x["title"]), escape(x.get("short") or x["title"])
    return (f'<details class="main pick" data-id="{day}{kind}" name="{day}"><summary><h3><span>{name}</span> <b>{short}</b></h3></summary>'
            '<div class="more">' + (f'<p class="line">{title}</p>' if short != title else "") + (f'<p>From {escape(x["by"])}</p>' if x.get("by") else "")
            + f'<a href="{escape(x["url"])}" target="_blank" rel="noopener">{label}</a></div></details>')


def section(day, stories, head, text, picks, ahead, at):
    """One day. at: when it last changed. head: the headline, the only h1 of the page. picks: its video, music and release. ahead: the day has no news yet, only what is expected."""
    when = datetime.fromisoformat(at.replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Madrid"))
    out, used = f'<p class="when" data-at="{at}">Updated {when.day} {when:%B}</p>', []  # the script says how long ago
    out += f"<h1>{escape(head)}</h1>" if head else ""
    out += f'<p class="sum">{escape(cut(text, LIMIT))}</p>' if text else ""
    out += '<div class="block"><h2 class="sr">Main of the day</h2>'
    for kind, name in [("video", "Video"), ("music", "Music"), ("release", "Release")]:
        if (x := picks.get(kind)) and x["url"].startswith("https://"):
            out += pick(day, kind, name, x)
    for group, name in MAIN:
        x = next((x for x in stories if x["main"] and x["group"] == group), None)
        if x:
            used.append(x)
            out += story(x, name)
    rest = [x for x in stories if x not in used]
    if rest:
        out += (f'<details class="rest" data-id="{day}rest" name="{day}"><summary><h3><span>{"Also" if ahead else "Other news" if used else "News"}</span> '
                f'<b>{len(rest)}{" more" if ahead else " story" if len(rest) == 1 else " stories"}</b></h3></summary><div>'
                + "".join(map(story, rest)) + "</div></details>")
    return f"<section>{out}</div></section>"


def long_date(day, weekday=False):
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
    path = f"{day}/card.png" if day and (HERE / day / "card.png").exists() else "card.png"
    return f"{SITE}{path}?v={crc32((HERE / path).read_bytes()):08x}"


def schema(day, title, head, about, url, published, modified, ahead):
    """What the page is, for search engines (schema.org)."""
    maker = {"@type": "Organization", "@id": SITE + "#organization", "name": "Small Paper", "url": SITE,
             "logo": {"@type": "ImageObject", "url": SITE + "icon-512.png", "width": 512, "height": 512}}
    website = {"@type": "WebSite", "@id": SITE + "#website", "name": "Small Paper", "url": SITE, "description": HOME_TEXT,
               "inLanguage": "en", "publisher": {"@id": maker["@id"]}}
    if not day:
        graph = [website, maker, {"@type": "CollectionPage", "@id": url, "url": url, "name": title, "description": about, "inLanguage": "en",
                                  "dateModified": modified, "isPartOf": {"@id": website["@id"]}, "primaryImageOfPage": image()}]
    else:
        graph = [
            {"@type": "Article" if ahead else "NewsArticle", "@id": url + "#article", "headline": head or title, "description": about, "image": [image(day)],
             "datePublished": published, "dateModified": modified, "inLanguage": "en", "isAccessibleForFree": True, "mainEntityOfPage": url,
             "author": {"@type": "Organization", "name": "Small Paper", "url": SITE}, "publisher": {"@id": maker["@id"]}, "isPartOf": {"@id": website["@id"]}},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Small Paper", "item": SITE},
                {"@type": "ListItem", "position": 2, "name": long_date(day), "item": url}]},
            website, maker]
    text = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("<", "\\u003c")
    return f'<script type="application/ld+json">{text}</script>\n'


def main():
    template = (HERE / "template.html").read_text()
    news = json.loads((HERE / "news.json").read_text())
    texts, heads, days = news["days"], news.get("heads", {}), {}
    for x in sorted(sorted(news["stories"], key=lambda x: x["n"]), key=lambda x: (x["day"], x["at"]), reverse=True):
        days.setdefault(x["day"], []).append(x)
    # A reversed stable sort keeps equal items in their old order, so n still counts up inside one update.
    newest, ahead, soon = next(iter(days)), "", news.get("tomorrow") or {}
    if soon.get("items") and soon["day"] > newest:
        ahead = soon["day"]
        texts, heads = {**texts, ahead: soon["text"]}, {**heads, ahead: soon.get("head", "")}
        days = {ahead: [{**x, "day": ahead, "at": news["stats"]["at"]} for x in sorted(soon["items"], key=lambda x: x["n"])], **days}
    order = list(days)
    changed = {d: news.get("updated", {}).get(d) or max(x["at"] for x in days[d]) for d in order}

    def page(day, home):
        way = "./" if home else "../"
        words = news.get("seo", {}).get(day, {})
        title = ("What to expect on " if day == ahead else "World news ") + long_date(day) + (f": {words['topics']}" if words else "")
        about = words.get("text") or cut(texts.get(day) or days[day][0]["line"], 155)
        url = f"{SITE}{day}/"
        if home:
            title, about, url = HOME_TITLE, HOME_TEXT, SITE
        published = news["stats"]["at"] if day == ahead else max(START, min(x["at"] for x in days[day]))
        modified = max(published, changed[day])
        at = order.index(day)
        links = [("prev", order[at + 1])] if at + 1 < len(order) else []
        links += [("next", order[at - 1])] if at else []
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
        meta += "".join(f'<link rel="{rel}" href="{way}{d}/">\n' for rel, d in links)
        meta += schema("" if home else day, title, heads.get(day), about, url, published, modified, day == ahead)
        # All days as links, for search engines and in case news.json can't be loaded. The script draws the calendar here.
        every = "".join(f'<a href="{way}{d}/" aria-label="{long_date(d)}">{int(d[8:])}</a>' for d in order)
        html = template
        for old, new in [
            ('<html lang="en">', f'<html lang="en" data-root="{way}"' + ("" if home else f' data-day="{day}" data-home="{escape(HOME_TITLE)}"') + ">"),
            ("<title>Small Paper</title>\n", meta),
            ('<p class="logo">Small Paper</p>', f'<p class="logo"><a href="{way}">Small Paper</a></p>'),
            ('<p id="msg">Loading the news…</p>', '<p id="msg" hidden></p>'),
            ('aria-label="Choose a day" hidden>', 'aria-label="Choose a day">'),
            ('<span id="day" aria-live="polite"></span>', f'<span id="day" aria-live="polite">{long_date(day, True)}</span>'),
            ('<div id="grid"></div>', f'<div id="grid">{every}</div>'),
            ('<div id="view"></div>', f'<div id="view" data-day="{day}">{section(day, days[day], heads.get(day, ""), texts.get(day, ""), news.get("picks", {}).get(day, {}), day == ahead, changed[day])}</div>'),
        ]:
            assert html.count(old) == 1, f"template.html must have this exactly once: {old}"
            html = html.replace(old, new)
        html = re.sub(r'<meta name="claude:search".*?>\n', "", html)
        return html.replace('<meta name="description" content="The main world news, one short and simple line each.">\n', "")

    (HERE / "index.html").write_text(page(newest, True))
    for day in order:
        (HERE / day).mkdir(exist_ok=True)
        (HERE / day / "index.html").write_text(page(day, False))
    urls = [(SITE, changed[newest])] + [(f"{SITE}{d}/", changed[d]) for d in order]
    (HERE / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{u}</loc><lastmod>{at}</lastmod></url>\n" for u, at in urls) + "</urlset>\n")
    (HERE / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
    (HERE / "site.webmanifest").write_text(json.dumps({
        "name": "Small Paper", "short_name": "Small Paper", "description": HOME_TEXT, "lang": "en", "start_url": "./", "display": "browser",
        "background_color": "#ffffff", "theme_color": "#ffffff",
        "icons": [{"src": f"icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png"} for n in (192, 512)]}, indent=1) + "\n")
    print(f"{len(order) - bool(ahead)} days, {len(news['stories'])} stories, {len(news.get('picks', {}))} days with video, music and release, "
          + (f"expected: {ahead}" if ahead else "nothing expected"))


if __name__ == "__main__":
    main()

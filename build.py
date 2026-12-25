"""Makes the pages of the site from template.html and news.json: the home page, one page per day and the sitemap.

Run it after every change: python3 build.py
Every page has its news in the HTML, so search engines can read it without running the script.
"""
import json
import re
from datetime import date, datetime
from html import escape
from pathlib import Path
from zoneinfo import ZoneInfo

SITE = "https://dplmsk-maker.github.io/small-paper/"
HERE = Path(__file__).parent
MAIN = [("world", "Main in the world"), ("ukraine", "Main in Ukraine"), ("ai", "Main on AI"), ("climate", "Main on Climate")]
HOME_TITLE = "Small Paper: the main world news in simple words"
HOME_TEXT = "One short paragraph and four lines a day: the main news in the world, in Ukraine, on AI and on climate, in simple words."


def story(x, label=""):
    head = (f"<span>{label}</span>" if label else "") + f"<b>{escape(x.get('short') or x['line'])}</b>"
    more = f'<p class="line">{escape(x["line"])}</p>' if x.get("short") else ""
    more += f"<p>{escape(x['why'])}</p>" if x.get("why") else ""
    more += "".join(f'<a href="{escape(l["url"])}" target="_blank" rel="noopener">{escape(l["name"])}</a>'
                    for l in x["links"] if l["url"].startswith("https://"))
    return (f'<details{" class=" + chr(34) + "main" + chr(34) if label else ""} data-id="{escape(x["day"] + x["line"])}"'
            f' name="{x["day"]}{"" if label else "rest"}">'
            f'<summary>{head}</summary><div class="more">{more}</div></details>')


def section(day, stories, text, picks, ahead, at):
    """One day. at: when it last changed. picks: its video, music and release. ahead: the day has no news yet, only what is expected."""
    when = datetime.fromisoformat(at.replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Madrid"))
    out, used = f'<p class="when" data-at="{at}">Updated {when.day} {when:%B}</p>', []  # the script says how long ago
    out += f'<p class="sum">{escape(text)}</p>' if text else ""
    for group, name in MAIN:
        x = next((x for x in stories if x["main"] and x["group"] == group), None)
        if x:
            used.append(x)
            out += story(x, name)
    rest = [x for x in stories if x not in used]
    if rest:
        out += (f'<details class="rest" data-id="{day}rest" name="{day}"><summary><span>{"Also expected" if ahead else "Other news" if used else "News"}</span>'
                f'<b>{len(rest)}{"" if ahead else " story" if len(rest) == 1 else " stories"}</b></summary><div>'
                + "".join(map(story, rest)) + "</div></details>")
    rows = "".join(f'<p><span>{name}</span><a href="{escape(x["url"])}" target="_blank" rel="noopener"'
                   + (f' title="{escape(x["by"])}"' if x.get("by") else "") + f'>{escape(x["title"])}</a></p>'
                   for kind, name in [("video", "Video of the day"), ("music", "Music of the day"), ("release", "Release of the day")]
                   if (x := picks.get(kind)) and x["url"].startswith("https://"))
    if rows:
        out += f'<div class="picks">{rows}</div>'
    return f"<section>{out}</section>"


def long_date(day, weekday=False):
    d = date.fromisoformat(day)
    return f"{d:%A}, " * weekday + f"{d.day} {d:%B %Y}"


def cut(text, size=155):
    """The first whole sentences that fit into a search result."""
    out = ""
    for part in re.split(r"(?<=[.!?]) ", text):
        if len(out) + len(part) >= size:
            break
        out += part + " "
    return out.strip() or text[:size]


def main():
    template = (HERE / "template.html").read_text()
    news = json.loads((HERE / "news.json").read_text())
    texts, days = news["days"], {}
    for x in sorted(sorted(news["stories"], key=lambda x: x["n"]), key=lambda x: (x["day"], x["at"]), reverse=True):
        days.setdefault(x["day"], []).append(x)
    # A reversed stable sort keeps equal items in their old order, so n still counts up inside one update.
    newest, ahead, soon = next(iter(days)), "", news.get("tomorrow") or {}
    if soon.get("items") and soon["day"] > newest:
        ahead = soon["day"]
        texts = {**texts, ahead: soon["text"]}
        days = {ahead: [{**x, "day": ahead, "at": news["stats"]["at"]} for x in sorted(soon["items"], key=lambda x: x["n"])], **days}
    order = list(days)
    changed = {d: news.get("updated", {}).get(d) or max(x["at"] for x in days[d]) for d in order}

    def page(day, home):
        way = "./" if home else "../"
        lead = next((x for x in days[day] if x["main"] and x["group"] == "world"), None)
        title = HOME_TITLE if home else f"News {long_date(day)}" + (f": {lead['short']}" if lead and lead.get("short") else "") + " | Small Paper"
        if day == ahead:
            title = f"What to expect on {long_date(day)} | Small Paper"
        about = HOME_TEXT if home else cut(texts.get(day) or days[day][0]["line"])
        url = SITE if home else f"{SITE}{day}/"
        at = order.index(day)
        links = [("prev", order[at + 1])] if at + 1 < len(order) else []
        links += [("next", order[at - 1])] if at else []
        meta = f'<title>{escape(title)}</title>\n<meta name="description" content="{escape(about)}">\n<link rel="canonical" href="{url}">\n'
        meta += "".join(f'<meta property="og:{k}" content="{escape(v)}">\n' for k, v in
                        [("site_name", "Small Paper"), ("type", "website" if home else "article"), ("title", title), ("description", about), ("url", url)])
        meta += "".join(f'<link rel="{rel}" href="{way}{d}/">\n' for rel, d in links)
        # All days as links, for search engines and in case news.json can't be loaded. The script draws the calendar here.
        every = "".join(f'<a href="{way}{d}/" aria-label="{long_date(d)}">{int(d[8:])}</a>' for d in order)
        html = template
        for old, new in [
            ('<html lang="en">', f'<html lang="en" data-root="{way}"' + ("" if home else f' data-day="{day}"') + ">"),
            ("<title>Small Paper</title>\n", meta),
            ("<h1>Small Paper</h1>", f'<h1><a href="{way}">Small Paper</a></h1>'),
            ('<p id="msg">Loading the news…</p>', '<p id="msg" hidden></p>'),
            ('aria-label="Choose a day" hidden>', 'aria-label="Choose a day">'),
            ('<span id="day" aria-live="polite"></span>', f'<span id="day" aria-live="polite">{long_date(day, True)}</span>'),
            ('<div id="grid"></div>', f'<div id="grid">{every}</div>'),
            ('<div id="view"></div>', f'<div id="view" data-day="{day}">{section(day, days[day], texts.get(day, ""), news.get("picks", {}).get(day, {}), day == ahead, changed[day])}</div>'),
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
        + "".join(f"<url><loc>{u}</loc><lastmod>{at[:10]}</lastmod></url>\n" for u, at in urls) + "</urlset>\n")
    print(f"{len(order) - bool(ahead)} days, {len(news['stories'])} stories, {len(news.get('picks', {}))} days with video, music and release, "
          + (f"expected: {ahead}" if ahead else "nothing expected"))


if __name__ == "__main__":
    main()

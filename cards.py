"""Draws the preview image of each day, month and year (2026/12/25/card.jpg, shown when a link is shared), the one of the home page and the icons.

Run it before build.py: python3 cards.py
It needs Pillow (pip install pillow). It draws only what is new or has changed. The words come from `seo` in news.json.
Behind the words is the background of the day, as a still picture from skies/ (skies.cjs makes them from looks.js).
"""
import json
from datetime import date
from pathlib import Path
from zlib import crc32

from PIL import Image, ImageDraw, ImageFont

from build import look

HERE = Path(__file__).parent
SIZE, EDGE, INK, PAPER, WORDS, DIM = (1200, 630), 80, "#121212", "#ffffff", "#ffffff", "#e2e4ea"
ICONS = {"icon-512.png": 512, "icon-192.png": 192, "apple-touch-icon.png": 180}


def font(size, weight=600):
    return ImageFont.truetype(HERE / "fonts" / f"Inter-{weight}.ttf", size)


def icon(size, round_corners=False):
    """The letter S on black. It is drawn large and made smaller, so the edges stay smooth."""
    big = Image.new("RGBA", (1024, 1024), INK)
    ImageDraw.Draw(big).text((512, 512), "S", PAPER, font(720), anchor="mm")
    if round_corners:
        mask = Image.new("L", big.size)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, 1023, 1023), 210, 255)
        big.putalpha(mask)
    return big.resize((size, size), Image.Resampling.LANCZOS)


def wrap(draw, text, face, width):
    out = [""]
    for word in text.split(" "):
        longer = f"{out[-1]} {word}".strip()
        if draw.textlength(longer, face) <= width:
            out[-1] = longer
        else:
            out.append(word)
    return out


def lines(draw, text, face, width):
    """Two topics get a line each. Longer texts fill the lines."""
    topics = text.replace(", ", ",\n").split("\n")
    if len(topics) == 2 and all(draw.textlength(x, face) <= width for x in topics):
        return topics
    return wrap(draw, text, face, width)


def card(path, small, large, sky):
    """One preview image: the small line above, the large words under it. The words are kept in the file to see later if they changed."""
    back = HERE / "skies" / f"{sky}.jpg"
    words = f"{small}|{large}|{sky} {crc32(back.read_bytes()) if back.exists() else 0:08x}"
    if path.exists() and Image.open(path).info.get("comment", b"").decode() == words:
        return 0
    image = Image.open(back).convert("RGB") if back.exists() else Image.new("RGB", SIZE, INK)  # a new look may have no picture yet
    draw = ImageDraw.Draw(image)
    mark = icon(72, True)
    image.paste(mark, (EDGE, 70), mark)
    draw.text((EDGE + 92, 106), "Small Paper", WORDS, font(40), anchor="lm")
    face = font(88)
    rows = lines(draw, large, face, SIZE[0] - 2 * EDGE)
    assert len(rows) <= 3, f"too long for the image: {large}"
    top = SIZE[1] - 74 - 104 * len(rows)
    draw.text((EDGE, top - 34), small, DIM, font(40, 400), anchor="ls")
    for n, row in enumerate(rows):
        draw.text((EDGE - 4, top + 104 * n + 52), row, WORDS, face, anchor="lm")
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, quality=88, comment=words)
    return 1


def main():
    news = json.loads((HERE / "news.json").read_text())
    drawn = card(HERE / "card.jpg", "Updated four times a day", "World news in simple\u00a0words", "night")
    ahead, looks = (news.get("tomorrow") or {}).get("day"), news.get("looks", {})
    for day, words in news["seo"].items():
        if len(day) < 10:  # a month or a year
            soon = news["months"][day].get("ahead")
            drawn += card(HERE / day.replace("-", "/") / "card.jpg", ("What to expect in " if soon else "") + (day if len(day) == 4 else f"{date.fromisoformat(day + '-01'):%B %Y}"), words["topics"], look(day, looks))
            continue
        d = date.fromisoformat(day)
        # The day that is still expected gets its normal image when its own news arrives.
        expected = day == ahead and not any(x["day"] == day for x in news["stories"])
        drawn += card(HERE / day.replace("-", "/") / "card.jpg", ("What to expect on " if expected else "") + f"{d:%A}, {d.day} {d:%B %Y}", words["topics"], look(day, looks))
    for name, size in ICONS.items():
        if not (HERE / name).exists():
            icon(size).convert("RGB").save(HERE / name)
    if not (HERE / "favicon.ico").exists():
        icon(256, True).save(HERE / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
        icon(96, True).save(HERE / "favicon-96.png")
    print(f"{drawn} preview images drawn, {len(news['seo'])} days and months have one")


if __name__ == "__main__":
    main()

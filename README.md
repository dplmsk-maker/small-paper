# Small Paper

The main world news, one short and simple line each. The page shows one day at a time, and arrows, swiping and a calendar (click the date) move between days. After today there is a page with what is expected tomorrow. Every year and month has its own address, such as `/2026/` and `/2026/12/`, and every day is inside its month: `/2026/12/25/`. The first addresses, such as `/2026-12-25/`, lead to the new ones. Tap a line for an explanation and its sources.

Website: https://small-paper.com/

- `template.html`: the design and the code of the page. Change this one.
- `news.json`: the news, the video, music and release of each day, what is expected tomorrow, and the numbers in the running line.
- `build.py`: makes the home page (`index.html`), folders for the years, their months and the days inside, and `sitemap.xml` from the two files above. Run `python3 build.py` after every change. It needs only Python.
  It also makes `about/` (the words are at the top of `build.py`) and `404.html`, the page for unknown addresses.
- `looks.js`: the library of moving backgrounds, each with a mood and when to use it. `sky.js` puts the one of the day behind the text. `looks` in `news.json` says which day has which; a day without one gets a neutral one. The look "night" is for About, the numbers and the 404 page, which are always dark.
- `skies/`: a still picture of every look, the background of the preview images. After a change in `looks.js` run `node skies.cjs` (it needs Playwright and Chrome), then `cards.py` and `build.py`.
- `cards.py`: draws the preview image of each day (shown when a link is shared) and the icons, with the font in `fonts/`. Run it before `build.py`. It needs Pillow (`pip install pillow`).

Don't edit `index.html` or the folders of days and months by hand, because `build.py` writes them again. Each page has its news in the HTML, so search engines can read it.

## Search engines

`build.py` writes the title, description, canonical address, preview tags and schema (schema.org) of every page, and `sitemap.xml`, `robots.txt` and `site.webmanifest`. The words come from `seo` in `news.json`.

To move the site to another address, change `SITE` at the top of `build.py` and run it again. Everything else follows.

## How it works

Four times a day Claude finds the main news, rewrites it in simple words and saves it to `news.json`. Then `build.py` makes the pages. The website is only files, so hosting is free.

The day of the war in Ukraine is counted by the page. Every other number links to its source.

To see the site on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000. Opening the file directly will not load the news.

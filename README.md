# Small Paper

The main world news, one short and simple line each. Newest day on top. Tap a line for an explanation and its sources. Only the newest two days show; the rest is behind "Older news".

Website: https://dplmsk-maker.github.io/small-paper/

- `index.html`: the whole website. Nothing to install or build.
- `news.json`: the news and the numbers in the stats bar.

## How it works

Twice a day Claude finds the main news, rewrites it in simple words and saves it to `news.json`. The website only displays that file, so hosting is free.

The day of the war in Ukraine is counted by the page. Every other number links to its source.

To see the site on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000. Opening the file directly will not load the news.

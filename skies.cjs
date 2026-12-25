// Draws a still picture of every background in looks.js: skies/<id>.jpg, 1200 x 630. cards.py puts the words on them.
// Run it after a change in looks.js: node skies.cjs [id ...]. It needs Playwright and Chrome.
const {chromium} = require(process.env.PLAYWRIGHT || "playwright"), fs = require("fs"), path = require("path");
const STRENGTH = .85; // more colour than on the site (.6), because these pictures are small and stand alone
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME || undefined}), page = await browser.newPage({viewport: {width: 1200, height: 630}});
  await page.setContent("<canvas id=c width=1200 height=630></canvas>");
  await page.addScriptTag({content: fs.readFileSync(path.join(__dirname, "looks.js"), "utf8")});
  fs.mkdirSync(path.join(__dirname, "skies"), {recursive: true});
  const only = process.argv.slice(2), ids = (await page.evaluate(() => LOOKS.map(l => l.id))).filter(id => !only.length || only.includes(id));
  for (const id of ids) {
    const data = await page.evaluate(([id, S]) => {
      const l = LOOKS.find(l => l.id === id), W = 1200, H = 630, g = document.getElementById("c").getContext("2d", {willReadFrequently: true});
      const mix = hex => "rgb(" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * S + 18 * (1 - S))) + ")";
      const [a, b, c, glow] = l.sky.map(mix), s = g.createLinearGradient(0, 0, 0, H);
      s.addColorStop(0, a); s.addColorStop(.5, b); s.addColorStop(1, c); g.globalAlpha = 1; g.fillStyle = s; g.fillRect(0, 0, W, H);
      const light = (x, y, r, k) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, glow); q.addColorStop(1, glow.replace("rgb", "rgba").replace(")", ",0)")); g.globalAlpha = k; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1; };
      light(W * .2, H * (l.low ? .8 : .05), W * .55, .55); light(W * .95, H * (l.low ? .9 : .2), W * .5, .35);
      const top = document.createElement("canvas"); top.width = W; top.height = H;
      l.draw(top.getContext("2d"), W, H, 41.1, {still: true, calm: () => 1, side: () => .75});
      g.globalAlpha = l.art || 1; g.drawImage(top, 0, 0); g.globalAlpha = 1;
      const p = g.getImageData(0, 0, W, H), d = p.data; // a little grain, so that the colours have no steps
      for (let i = 0, r = 7; i < d.length; i += 4) { r = r * 16807 % 2147483647; const n = r / 2147483647 * 5 - 2.5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      g.putImageData(p, 0, 0); return document.getElementById("c").toDataURL("image/jpeg", .9);
    }, [id, STRENGTH]);
    fs.writeFileSync(path.join(__dirname, "skies", id + ".jpg"), Buffer.from(data.split(",")[1], "base64"));
  }
  await browser.close(); console.log(ids.length + " pictures drawn");
})();

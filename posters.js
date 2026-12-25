// The poster art of Small Paper: flat colours and one simple moving shape. The first 8 belong to the topics of every day, the others are for special posts.
// Same idea as looks.js: draw(g, W, H, t, e), where g is a canvas context and t the time in seconds. Everything depends only on t.
// mood is "daily" for the topics and "special" for special posts. The ids begin with "poster-", so they never clash with looks.js.
// The shape fills a box of W x H that stands on the lower edge of the picture. bg, ink and fg are the colours of the paper, the words and the shape.
const POSTERS = (() => {
const {sin, cos, PI, min, max, floor, abs, sqrt} = Math, TAU = 2 * PI, K = "#121212", CREAM = "#f4efe4", RED = "#ff5a36";
const rnd = (i, k) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - floor(v); };
const ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.fill(); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const line = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const box = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const hill = (g, W, H, f, c) => { const p = [[0, H]]; for (let x = 0; x <= W; x += 6) p.push([x, f(x)]); p.push([W, f(W)], [W, H]); poly(g, p, c); };

function globe(g, W, H, t) {
  const r = W * .56, x = W / 2, y = r + H * .04, w = r * .035; disc(g, x, y, r, this.fg);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.strokeStyle = this.bg; g.lineWidth = w;
  for (let k = 0; k < 6; k++) { const a = ((k + t * .12) % 6) / 6 * PI; g.beginPath(); g.ellipse(x, y, r * abs(cos(a)), r, 0, cos(a) > 0 ? -PI / 2 : PI / 2, cos(a) > 0 ? PI / 2 : PI * 1.5); g.stroke(); }
  for (let k = -3; k < 4; k++) line(g, [[x - r, y + r * k / 4], [x + r, y + r * k / 4]], this.bg, w); g.restore();
}
function field(g, W, H, t) { // blue above, yellow below, never the other way round: that is the flag upside down
  const top = x => H * (.22 + .09 * sin(2.6 * x / W + t * .35)), far = W * .5; hill(g, W, H, top, this.fg);
  g.save(); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, top(x) + 6); g.lineTo(W, H); g.clip();
  for (let k = -10; k <= 10; k++) { const a = far + k * W * .03, b = far + k * W * .3; poly(g, [[a - 1, 0], [a + 1, 0], [b + W * .024, H], [b - W * .024, H]], "#e0a800"); } g.restore();
}
function dots(g, W, H, t) { const n = 12, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j * s < H; j++) { const v = sin(i * .62 + t * .9) + sin(j * .8 - t * .7) + sin((i + j) * .45 + t * .5); disc(g, (i + .5) * s, (j + .5) * s, s * (.09 + .37 * (v + 3) / 6) * min(1, .45 + j * s / H), this.fg); } }
function waves(g, W, H, t) { disc(g, W * .64, W * .18 + sin(t * .5) * 10, W * .17, RED); [this.fg, "#4fb58a", "#cdf3d8", this.fg].forEach((c, k) => hill(g, W, H, x => H * (.36 + k * .17) + W * .033 * sin(TAU * 2 * x / W + t * (.9 - k * .12) + k * 1.9), c)); }
function play(g, W, H, t) { const r = min(W * .42, H * .42), x = W / 2, y = H * .46, b = 1 + .03 * sin(t * 2.1); disc(g, x, y, r * b, this.fg); const q = r * .5; poly(g, [[x - q * .75, y - q], [x - q * .75, y + q], [x + q * 1.05, y]], "#fff"); }
function record(g, W, H, t) {
  const r = W * .56, x = W / 2, y = r; disc(g, x, y, r, "#2a2a2a"); g.strokeStyle = "#484848"; g.lineWidth = r * .006;
  for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(x, y, r * (.96 - k * .045), 0, TAU); g.stroke(); }
  for (const o of [0, PI]) { g.fillStyle = "#4b4b4b"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .96, t * .5 - .6 + o, t * .5 - .3 + o); g.fill(); }
  disc(g, x, y, r * .4, this.fg); disc(g, x + cos(t * 1.5) * r * .27, y + sin(t * 1.5) * r * .27, r * .035, this.bg); disc(g, x, y, r * .055, this.bg);
}
function badge(g, W, H, t) { const r = min(W * .46, H * .44), x = W / 2, y = H * .46, p = []; for (let k = 0; k < 36; k++) { const a = PI * k / 18 + t * .15, q = k % 2 ? r : r * .8; p.push([x + q * cos(a), y + q * sin(a)]); } poly(g, p, this.fg); g.fillStyle = "#fff"; g.font = `600 ${r * .5}px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("New", x, y + r * .02); }
function sunrise(g, W, H, t) { const w = min(W, H / .6), x = W / 2, r = w * .24; for (let k = -1; k < 14; k++) { const a = PI * (k + .5 + (t * .15) % 1) / 13, d = .055, q = [r * 1.22, w * .6]; poly(g, [[q[0], -d], [q[0], d], [q[1], d], [q[1], -d]].map(([l, o]) => [x - l * cos(a + o), H - l * sin(a + o)]), this.fg); } g.fillStyle = this.bg; disc(g, x, H, r, this.fg); }

function quake(g, W, H, t) { // rings that run out from one point, and a broken ground
  const x = W / 2, y = H * .62; g.strokeStyle = this.fg; for (let k = 0; k < 7; k++) { const p = (k / 7 + t * .09) % 1; g.lineWidth = W * .034 * (1 - p); g.beginPath(); g.arc(x, y, W * .72 * p, PI, TAU); g.stroke(); }
  const j = sin(t * 9) * 4 * max(0, sin(t * 1.05)); box(g, 0, y, W, H, this.fg); const c = [[0, 0], [-34, .22], [22, .42], [-28, .62], [30, .82], [0, 1.02]];
  poly(g, [...c.map(([a, b]) => [x + a - 24 * (1 - b) + j, y + (H - y) * b - 2]), ...c.slice().reverse().map(([a, b]) => [x + a + 40 * (1.2 - b) + j, y + (H - y) * b - 2])], this.bg);
}
function fire(g, W, H, t) { const flame = (x, w, h, c, s) => { const a = sin(t * 2.2 + s) * w * .13, b = sin(t * 3.1 + s * 2) * w * .08; g.fillStyle = c; g.beginPath(); g.moveTo(x + a, H - h); g.bezierCurveTo(x + w * .16 + b, H - h * .66, x + w * .62, H - h * .52, x + w * .5, H + 4); g.lineTo(x - w * .5, H + 4); g.bezierCurveTo(x - w * .66, H - h * .42, x - w * .22 + b, H - h * .56, x + a, H - h); g.fill(); };
  for (let i = 0; i < 5; i++) flame(W * (.06 + i * .22), W * .36, H * (.62 + .28 * rnd(i, 3)) * (1 + .05 * sin(t * 2 + i)), this.fg, i); for (let i = 0; i < 4; i++) flame(W * (.17 + i * .22), W * .22, H * (.40 + .16 * rnd(i, 5)) * (1 + .06 * sin(t * 2.4 + i)), "#ffd84d", i + 7); for (let i = 0; i < 5; i++) flame(W * (.06 + i * .22), W * .15, H * .22, CREAM, i + 13); }
function storm(g, W, H, t) { const x = W / 2 + sin(t * .6) * 14, y = H * .27, q = t % 6, on = q < 4.6 ? 1 : .35 + .65 * abs(cos((q - 4.6) * PI / 1.4)); for (let i = 0; i < 9; i++) { const X = W * (.1 + i * .1), p = (t * .7 + rnd(i, 1)) % 1; line(g, [[X - p * 40, y + H * (.2 + p * .5)], [X - p * 40 - 16, y + H * (.27 + p * .5)]], this.ink, 10); }
  g.globalAlpha = on; poly(g, [[x + 40, y], [x - 110, y + H * .36], [x - 5, y + H * .36], [x - 60, y + H * .7], [x + 130, y + H * .25], [x + 20, y + H * .25], [x + 90, y]], this.fg); g.globalAlpha = 1;
  const c = CREAM; disc(g, x - W * .2, y, H * .15, c); disc(g, x - W * .02, y - H * .07, H * .2, c); disc(g, x + W * .19, y, H * .16, c); box(g, x - W * .33, y - H * .01, W * .68, H * .17, c, H * .085); }
function snow(g, W, H, t) { const x = W / 2, y = H * .56, r = min(W * .5, H * .56); g.save(); g.translate(x, y); g.rotate(t * .12); for (let k = 0; k < 6; k++) { g.rotate(PI / 3); line(g, [[0, 0], [0, -r]], this.fg, r * .075); for (const [d, l] of [[.42, .26], [.68, .2]]) for (const s of [-1, 1]) line(g, [[0, -r * d], [s * r * l, -r * (d + l * .7)]], this.fg, r * .06); } g.restore(); }
function heat(g, W, H, t) { const x = W / 2, w = min(W * .15, H * .19), b = H * .74, r = w * 1.05, up = .18 + .1 * sin(t * .9); for (let k = 0; k < 8; k++) { const y = H * (.1 + k * .072); line(g, [[x + w * 1.05, y], [x + w * (k % 2 ? 1.5 : 1.95), y]], this.ink, 12); } box(g, x - w * .72, H * .02, w * 1.44, b, this.ink, w * .72); disc(g, x, b, r * 1.22, this.ink); box(g, x - w * .4, H * .06, w * .8, b - H * .06, CREAM, w * .4); box(g, x - w * .4, H * up, w * .8, b - H * up, this.fg, w * .4); disc(g, x, b, r * .92, this.fg); }
function boat(g, W, H, t) { const s = sin(t * 1.1), x = W / 2, y = H * .56 + s * 10; g.save(); g.translate(x, y); g.rotate(sin(t * 1.1 + .8) * .05); poly(g, [[-W * .27, 0], [W * .27, 0], [W * .19, H * .2], [-W * .19, H * .2]], this.ink); poly(g, [[14, -H * .52], [14, -26], [W * .22, -26]], this.fg); poly(g, [[-14, -H * .42], [-14, -26], [-W * .16, -26]], CREAM); g.restore(); ["#0b3a8f", "#1b5fd1", "#0b3a8f"].forEach((c, k) => hill(g, W, H, X => H * (.68 + k * .11) + 20 * sin(TAU * 2.5 * X / W + t * (1.2 - k * .3) + k * 2), c)); }
function oil(g, W, H, t) { const r = min(W * .3, H * .34), x = W / 2, y = H * .58 + sin(t * 1.2) * 8; g.fillStyle = this.fg; g.beginPath(); g.moveTo(x, y - r * 1.72); g.bezierCurveTo(x + r * .3, y - r * 1.05, x + r, y - r * .55, x + r, y); g.arc(x, y, r, 0, PI); g.bezierCurveTo(x - r, y - r * .55, x - r * .3, y - r * 1.05, x, y - r * 1.72); g.fill(); g.strokeStyle = this.bg; g.lineWidth = r * .11; g.lineCap = "round"; g.beginPath(); g.arc(x, y, r * .68, PI * .55, PI * .9); g.stroke(); }
function dark(g, W, H, t) { // houses whose windows go out and come back
  const b = [[0, .5], [.17, .78], [.36, .6], [.53, .92], [.72, .66], [.88, .82]]; b.forEach(([x, h], i) => { const w = W * ((b[i + 1]?.[0] ?? 1) - x) + 1, X = W * x, Y = H * (1 - h); box(g, X, Y, w, H, i % 2 ? "#26263a" : "#1c1c2b"); const n = 3, s = w / 4; for (let c = 0; c < n; c++) for (let r = 0; Y + s * (r * 1.35 + 1.4) < H; r++) { const z = i * 90 + r * 7 + c, lit = rnd(z, 2) < .3 && sin(t * (.4 + rnd(z, 3)) + z) > -.4; box(g, X + s * (.42 + c * 1.12), Y + s * (.6 + r * 1.35), s * .72, s * .84, lit ? this.fg : "#3a3a52"); } }); }
function vote(g, W, H, t) { const x = W / 2, w = W * .62, y = H * .48, d = .5 - .5 * cos(t * 1.05), pw = W * .27, ph = H * .4, py = y - ph * (1.05 - .5 * d); g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); box(g, x - pw / 2, py, pw, ph, "#fff", 10); line(g, [[x - pw * .2, py + ph * .5], [x - pw * .04, py + ph * .68], [x + pw * .24, py + ph * .3]], this.fg, 24); g.restore(); box(g, x - w / 2, y, w, H, this.ink); box(g, x - w / 2 - 34, y - 10, w + 68, 64, this.ink, 12); box(g, x - pw * .66, y + 8, pw * 1.32, 18, this.bg, 9); }
function court(g, W, H, t) { const a = sin(t * .9) * .11, x = W / 2, y = H * .2, l = W * .33, c = this.fg; box(g, x - 15, y, 30, H, c); disc(g, x, y, 36, c); box(g, x - W * .2, H - 46, W * .4, 60, c, 14); const e = s => [x + s * l * cos(a), y + s * l * sin(a)]; line(g, [e(-1), e(1)], c, 24); for (const s of [-1, 1]) { const [X, Y] = e(s), r = W * .15, d = H * .34; line(g, [[X - r, Y + d], [X, Y], [X + r, Y + d]], c, 9); g.fillStyle = c; g.beginPath(); g.arc(X, Y + d, r, 0, PI); g.fill(); } }
function money(g, W, H, t) { const n = 5, w = W * .15, gap = (W - n * w) / (n + 1); for (let i = 0; i < n; i++) { const m = 3 + i * 1.6 + 1.1 * sin(t * .8 + i), h = H * .072; for (let k = 0; k < m; k++) { const x = gap + i * (w + gap), y = H - (k + 1) * h; g.save(); g.beginPath(); g.rect(0, y - h * min(1, m - k) + h, W, h * 1.2); box(g, x, y + 5, w, h - 9, this.fg, 12); box(g, x + w * .3, y + 5, w * .1, h - 9, this.bg); box(g, x + w * .6, y + 5, w * .1, h - 9, this.bg); g.restore(); } } }
function swap(g, W, H, t) { const m = sin(t * 1.1) * W * .06, arrow = (y, s, c) => { g.save(); g.translate(W / 2 + m * s, y); g.scale(s, 1); poly(g, [[-W * .4, -H * .07], [W * .12, -H * .07], [W * .12, -H * .19], [W * .4, 0], [W * .12, H * .19], [W * .12, H * .07], [-W * .4, H * .07]], c); g.restore(); }; arrow(H * .27, 1, this.fg); arrow(H * .7, -1, this.ink); }
function peace(g, W, H, t) { const r = min(W * .29, H * .42), d = r * (.62 + .22 * cos(t * .8)), y = H * .5, a = [W / 2 - d, y], b = [W / 2 + d, y]; disc(g, ...a, r, this.fg); disc(g, ...b, r, "#0057b7"); g.save(); g.beginPath(); g.arc(...a, r, 0, TAU); g.clip(); disc(g, ...b, r, CREAM); g.restore(); }
function space(g, W, H, t) { for (let i = 0; i < 26; i++) disc(g, W * rnd(i, 1), H * rnd(i, 2), (3 + 5 * rnd(i, 3)) * (.7 + .3 * sin(t * 1.5 + i)), CREAM); const x = W / 2, y = H * .52, r = min(W * .25, H * .34), half = (a, b) => { g.save(); g.translate(x, y); g.rotate(-.35); g.strokeStyle = "#ffd84d"; g.lineWidth = r * .14; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * .5, 0, a, b); g.stroke(); g.restore(); }; half(PI, TAU); disc(g, x, y, r, this.fg); half(0, PI); g.save(); g.translate(x, y); g.rotate(-.35); disc(g, cos(t * .7) * r * 1.75, sin(t * .7) * r * .5, r * .13 * (sin(t * .7) > 0 ? 1 : 0), CREAM); g.restore(); }
function health(g, W, H, t) { const y = H * .5, beat = [[0, 0], [.34, 0], [.39, -.16], [.44, 0], [.48, .1], [.53, -.8], [.59, .62], [.64, 0], [.7, -.14], [.76, 0], [1, 0]], o = (t / 6 * W) % W, at = u => { u = ((u % 1) + 1) % 1; for (let i = 1; i < beat.length; i++) if (u <= beat[i][0]) { const [a, b] = [beat[i - 1], beat[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); } return 0; }, p = []; for (let x = -10; x <= W + 10; x += 3) p.push([x, y + at((x + o) / W) * H * .48]); line(g, p, this.fg, W * .034); }
function sport(g, W, H, t) { const q = (t % 1.5) / 1.5, h = 4 * q * (1 - q), r = min(W * .2, H * .25), x = W / 2, y = H * .86 - r - h * H * .34, f = 1 - .1 * max(0, 1 - h * 8); box(g, 0, H * .86, W, H, this.fg); g.fillStyle = this.fg; g.beginPath(); g.ellipse(x, y, r * (2 - f), r * f, 0, 0, TAU); g.fill(); g.save(); g.beginPath(); g.ellipse(x, y, r * (2 - f), r * f, 0, 0, TAU); g.clip(); g.translate(x, y); g.rotate(t * 1.2); const pent = (X, Y, s, a) => poly(g, [0, 1, 2, 3, 4].map(k => [X + s * cos(a + TAU * k / 5), Y + s * sin(a + TAU * k / 5)]), CREAM); pent(0, 0, r * .36, -PI / 2); for (let k = 0; k < 5; k++) { const a = -PI / 2 + TAU * k / 5; line(g, [[cos(a) * r * .36, sin(a) * r * .36], [cos(a) * r * .8, sin(a) * r * .8]], CREAM, r * .05); pent(cos(a) * r, sin(a) * r, r * .33, a + PI); } g.restore(); }

function candle(g, W, H, t) { const x = W / 2, w = W * .13, y = H * .6, f = 1 + .05 * sin(t * 3.1) + .03 * sin(t * 7.3), l = sin(t * 1.7) * 7, r = min(W * .06, H * .1); for (const [q, a] of [[3.4, .08], [2.6, .1], [1.8, .13]]) { g.globalAlpha = a; disc(g, x, y - r * 1.6, r * q * f, this.fg); } g.globalAlpha = 1; box(g, x - w / 2, y, w, H, CREAM, 10); line(g, [[x, y], [x, y - r * .5]], "#777", 8); g.fillStyle = this.fg; g.beginPath(); g.moveTo(x + l, y - r * 3.3 * f); g.bezierCurveTo(x + r * .4, y - r * 2.2, x + r, y - r * 1.8, x + r, y - r * 1.2); g.arc(x, y - r * 1.2, r, 0, PI); g.bezierCurveTo(x - r, y - r * 1.8, x - r * .4, y - r * 2.2, x + l, y - r * 3.3 * f); g.fill(); }
function atom(g, W, H, t) { const x = W / 2, y = H * .5, r = min(W * .42, H * .46); for (let k = 0; k < 3; k++) { const a = PI * k / 3 + .3; g.strokeStyle = this.ink; g.lineWidth = r * .045; g.beginPath(); g.ellipse(x, y, r, r * .36, a, 0, TAU); g.stroke(); const q = t * 1.05 + k * 2.1, X = r * cos(q), Y = r * .36 * sin(q); disc(g, x + X * cos(a) - Y * sin(a), y + X * sin(a) + Y * cos(a), r * .085, this.fg); } disc(g, x, y, r * .17, this.fg); }

return [
  {id: "poster-world", mood: "daily", name: "World", when: "Every day: the main world story", bg: RED, ink: K, fg: K, draw: globe},
  {id: "poster-ukraine", mood: "daily", name: "Ukraine", when: "Every day: the main story from Ukraine", bg: "#0057b7", ink: "#fff", fg: "#ffd700", draw: field},
  {id: "poster-ai", mood: "daily", name: "AI", when: "Every day: the main AI story", bg: "#c3b1ff", ink: K, fg: K, draw: dots},
  {id: "poster-climate", mood: "daily", name: "Climate", when: "Every day: the main climate story", bg: "#0b6b4f", ink: CREAM, fg: "#9fe3b4", draw: waves},
  {id: "poster-video", mood: "daily", name: "Video", when: "Every day: video", bg: "#ffb3d1", ink: K, fg: "#e4002b", draw: play},
  {id: "poster-music", mood: "daily", name: "Music", when: "Every day: music", bg: K, ink: CREAM, fg: RED, draw: record},
  {id: "poster-release", mood: "daily", name: "Release", when: "Every day: release", bg: "#ffd84d", ink: K, fg: "#0057b7", draw: badge},
  {id: "poster-tomorrow", mood: "daily", name: "Tomorrow", when: "Every day: what to expect", bg: "#a9d8ff", ink: K, fg: RED, draw: sunrise},
  {id: "poster-quake", mood: "special", name: "Quake", when: "Earthquakes, blasts", bg: "#d9c7a8", ink: K, fg: "#7a2e1d", draw: quake},
  {id: "poster-fire", mood: "special", name: "Fire", when: "Fires, riots", bg: K, ink: CREAM, fg: RED, draw: fire},
  {id: "poster-storm", mood: "special", name: "Storm", when: "Storms, cyclones", bg: "#3b4a6b", ink: CREAM, fg: "#ffd84d", draw: storm},
  {id: "poster-snow", mood: "special", name: "Snow", when: "Cold, snow, winter", bg: "#cfe8f7", ink: K, fg: "#0057b7", draw: snow},
  {id: "poster-heat", mood: "special", name: "Heat", when: "Heat records, drought", bg: "#ffab66", ink: K, fg: "#e4002b", draw: heat},
  {id: "poster-boat", mood: "special", name: "Boat", when: "Ships and sea routes. Not when people drowned: use Candle", bg: "#a9d8ff", ink: K, fg: RED, draw: boat},
  {id: "poster-oil", mood: "special", name: "Oil", when: "Oil, gas, fuel", bg: "#e3ef7c", ink: K, fg: K, draw: oil},
  {id: "poster-dark", mood: "special", name: "Lights out", when: "Power cuts, cities under attack", bg: "#4a4a6e", ink: CREAM, fg: "#ffd84d", draw: dark},
  {id: "poster-vote", mood: "special", name: "Vote", when: "Elections, votes, new laws", bg: "#9fe3b4", ink: K, fg: "#0b6b4f", draw: vote},
  {id: "poster-court", mood: "special", name: "Court", when: "Trials, court decisions", bg: "#6b1f3a", ink: CREAM, fg: "#ffb3d1", draw: court},
  {id: "poster-money", mood: "special", name: "Money", when: "Deals, markets, big sums", bg: "#0b6b4f", ink: CREAM, fg: "#ffd84d", draw: money},
  {id: "poster-swap", mood: "special", name: "Swap", when: "Prisoner swaps, trade", bg: "#ffd84d", ink: K, fg: "#0057b7", draw: swap},
  {id: "poster-peace", mood: "special", name: "Peace", when: "Truces, deals, talks", bg: "#a9d8ff", ink: K, fg: "#ffd700", draw: peace},
  {id: "poster-space", mood: "special", name: "Space", when: "Space, the Moon, science", bg: "#1a1c3f", ink: CREAM, fg: RED, draw: space},
  {id: "poster-health", mood: "special", name: "Health", when: "Health, vaccines, diseases", bg: "#ffffff", ink: K, fg: "#e4002b", draw: health},
  {id: "poster-sport", mood: "special", name: "Sport", when: "Matches, cups, records", bg: "#4fb58a", ink: K, fg: K, draw: sport},
  {id: "poster-candle", mood: "special", name: "Candle", when: "Many people died, a day of mourning", bg: K, ink: CREAM, fg: "#ffb547", draw: candle},
  {id: "poster-atom", mood: "special", name: "Science", when: "Research, discoveries", bg: "#ffb3d1", ink: K, fg: "#0057b7", draw: atom},
];
})();
if (typeof module !== "undefined") module.exports = {POSTERS};

// Pictures for questions. Everything is inline SVG or plain HTML, so the app
// works offline and needs no image files.

export const PALETTE = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899'];
export const COLORS = [
  { name: 'red', hex: '#ef4444' },
  { name: 'blue', hex: '#3b82f6' },
  { name: 'green', hex: '#22c55e' },
  { name: 'yellow', hex: '#eab308' },
  { name: 'purple', hex: '#a855f7' },
  { name: 'orange', hex: '#f97316' },
];

const INK = '#1e293b';
const f = (v) => Math.round(v * 10) / 10;
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let uid = 0;
const nextId = (p) => `${p}${++uid}`;

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function svg(w, h, body, cls = '', displayW = w) {
  const dh = (h * displayW) / w;
  return `<svg class="vis ${cls}" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(displayW)}" height="${f(dh)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
}

function mix(hex, to, t) {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const ch = (v, s) => (v >> s) & 255;
  return '#' + [16, 8, 0].map((s) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t).toString(16).padStart(2, '0')).join('');
}

const line = (x1, y1, x2, y2, w = 4) =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;

// ---------- Mascot ----------

export function mascot(cls = '') {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 44 : 86;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    pts.push(`${f(100 + r * Math.cos(a))},${f(106 + r * Math.sin(a))}`);
  }
  return `<svg class="mascot ${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <polygon points="${pts.join(' ')}" fill="#ffd23f" stroke="#ffb703" stroke-width="16" stroke-linejoin="round"/>
    <ellipse cx="84" cy="102" rx="8" ry="11" fill="${INK}"/><ellipse cx="116" cy="102" rx="8" ry="11" fill="${INK}"/>
    <circle cx="87" cy="98" r="3" fill="#fff"/><circle cx="119" cy="98" r="3" fill="#fff"/>
    <circle cx="70" cy="124" r="8" fill="#ff8fab" opacity=".65"/><circle cx="130" cy="124" r="8" fill="#ff8fab" opacity=".65"/>
    <path d="M86,124 Q100,140 114,124" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// ---------- Counting pictures ----------

export function emojiGrid(e, n, perRow = 5, crossFrom = Infinity, cls = '') {
  let s = `<div class="emoji-grid ${cls}" style="--cols:${Math.max(1, Math.min(perRow, n))}">`;
  for (let i = 0; i < n; i++) s += i >= crossFrom ? `<span class="emo crossed"><span class="g">${e}</span></span>` : `<span class="emo">${e}</span>`;
  return s + '</div>';
}

export function picAdd(e, a, b) {
  return `<div class="pic-eq"><div class="pic-group">${emojiGrid(e, a, 5)}</div><div class="pic-op">+</div><div class="pic-group">${emojiGrid(e, b, 5)}</div></div>`;
}

// Equation with an answer box. Tokens are separated by spaces; "?" becomes the box.
export function eq(text, cls = '') {
  const html = text
    .split(' ')
    .map((tok) => (tok === '?' ? '<span class="box" data-slot></span>' : `<span>${esc(tok)}</span>`))
    .join('');
  return `<div class="eq ${cls}">${html}</div>`;
}

export function vertical(a, op, b) {
  return `<div class="vert"><span></span><span class="n">${a}</span><span class="op">${esc(op)}</span><span class="n">${b}</span><span class="rule"></span><span></span><span class="n"><span class="box" data-slot></span></span></div>`;
}

export function seqTiles(nums) {
  return `<div class="tiles">${nums
    .map((n) => (n === null ? '<span class="tile box" data-slot></span>' : `<span class="tile">${n}</span>`))
    .join('')}</div>`;
}

export function tenFrames(n, color = '#ef4444') {
  const frames = Math.max(1, Math.ceil(n / 10));
  const c = 48, pad = 4, gap = 18, fh = c * 2;
  const w = c * 5 + pad * 2;
  const h = frames * fh + (frames - 1) * gap + pad * 2;
  let b = '';
  for (let fr = 0; fr < frames; fr++) {
    const y0 = pad + fr * (fh + gap);
    b += `<rect x="${pad}" y="${y0}" width="${c * 5}" height="${fh}" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
    for (let i = 1; i < 5; i++) b += `<line x1="${pad + i * c}" y1="${y0}" x2="${pad + i * c}" y2="${y0 + fh}" stroke="${INK}" stroke-width="2"/>`;
    b += `<line x1="${pad}" y1="${y0 + c}" x2="${pad + 5 * c}" y2="${y0 + c}" stroke="${INK}" stroke-width="2"/>`;
    const k = Math.min(10, n - fr * 10);
    for (let i = 0; i < k; i++) {
      const cx = pad + (i % 5) * c + c / 2;
      const cy = y0 + Math.floor(i / 5) * c + c / 2;
      b += `<circle cx="${cx}" cy="${cy}" r="16" fill="${color}"/>`;
    }
  }
  return svg(w, h, b, 'tenframe');
}

export function baseTen(h, t, o) {
  const u = 14, H = u * 10;
  let x = 4, b = '';
  const stroke = '#1e3a8a';
  for (let i = 0; i < h; i++) {
    b += `<rect x="${x}" y="4" width="${H}" height="${H}" fill="#93c5fd" stroke="${stroke}" stroke-width="2"/>`;
    for (let k = 1; k < 10; k++) {
      b += `<line x1="${x + k * u}" y1="4" x2="${x + k * u}" y2="${4 + H}" stroke="${stroke}" stroke-width="0.8"/>`;
      b += `<line x1="${x}" y1="${4 + k * u}" x2="${x + H}" y2="${4 + k * u}" stroke="${stroke}" stroke-width="0.8"/>`;
    }
    x += H + 16;
  }
  for (let i = 0; i < t; i++) {
    b += `<rect x="${x}" y="4" width="${u}" height="${H}" fill="#60a5fa" stroke="${stroke}" stroke-width="2"/>`;
    for (let k = 1; k < 10; k++) b += `<line x1="${x}" y1="${4 + k * u}" x2="${x + u}" y2="${4 + k * u}" stroke="${stroke}" stroke-width="1"/>`;
    x += u + 9;
  }
  if (o > 0) {
    x += 14;
    for (let i = 0; i < o; i++) {
      b += `<rect x="${x + (i % 5) * (u + 6)}" y="${4 + Math.floor(i / 5) * (u + 6)}" width="${u}" height="${u}" fill="#60a5fa" stroke="${stroke}" stroke-width="1.6"/>`;
    }
    x += 5 * (u + 6);
  }
  return svg(Math.max(x, 40), H + 8, b, 'blocks');
}

export function numberLine(values, missing) {
  const sp = 60, pad = 36, n = values.length, w = pad * 2 + sp * (n - 1), y = 34;
  let b = `<line x1="8" y1="${y}" x2="${w - 8}" y2="${y}" stroke="${INK}" stroke-width="4"/>`;
  b += `<polygon points="2,${y} 18,${y - 9} 18,${y + 9}" fill="${INK}"/><polygon points="${w - 2},${y} ${w - 18},${y - 9} ${w - 18},${y + 9}" fill="${INK}"/>`;
  values.forEach((v, i) => {
    const x = pad + i * sp;
    b += `<line x1="${x}" y1="${y - 12}" x2="${x}" y2="${y + 12}" stroke="${INK}" stroke-width="3"/>`;
    if (i === missing) {
      b += `<rect x="${x - 27}" y="${y + 20}" width="54" height="40" rx="8" fill="#eef6ff" stroke="#2f80ed" stroke-width="3" stroke-dasharray="6 4"/>`;
      b += `<text x="${x}" y="${y + 41}" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="800" fill="#2f80ed">?</text>`;
    } else {
      b += `<text x="${x}" y="${y + 40}" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="700" fill="${INK}">${v}</text>`;
    }
  });
  return svg(w, 94, b, 'numberline');
}

// ---------- Time ----------

export function clock(h, m, displayW = 230) {
  const c = 110;
  let b = `<circle cx="${c}" cy="${c}" r="102" fill="#fff" stroke="${INK}" stroke-width="8"/>`;
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 84 : 89;
    b += `<line x1="${f(c + Math.sin(a) * r1)}" y1="${f(c - Math.cos(a) * r1)}" x2="${f(c + Math.sin(a) * 95)}" y2="${f(c - Math.cos(a) * 95)}" stroke="${INK}" stroke-width="${major ? 3 : 1.5}"/>`;
  }
  const hand = (deg, len, wid, col) => {
    const a = (deg * Math.PI) / 180;
    return `<line x1="${c}" y1="${c}" x2="${f(c + Math.sin(a) * len)}" y2="${f(c - Math.cos(a) * len)}" stroke="${col}" stroke-width="${wid}" stroke-linecap="round"/>`;
  };
  b += hand(((h % 12) + m / 60) * 30, 46, 11, INK);
  b += hand(m * 6, 80, 6, '#2f80ed');
  b += `<circle cx="${c}" cy="${c}" r="8" fill="${INK}"/>`;
  // Numbers go on top of the hands with a white outline so they stay readable.
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 * Math.PI) / 180;
    b += `<text x="${f(c + Math.sin(a) * 65)}" y="${f(c - Math.cos(a) * 65)}" text-anchor="middle" dominant-baseline="central" font-size="24" font-weight="800" fill="${INK}" stroke="#fff" stroke-width="5" paint-order="stroke">${n}</text>`;
  }
  return svg(220, 220, b, 'clock', displayW);
}

// ---------- Length ----------

function pencilShape(x, y, L, color) {
  const h = 26, er = 12, band = 7, tip = 24;
  const bodyW = Math.max(4, L - er - band - tip);
  const tx = x + er + band + bodyW;
  return (
    `<rect x="${f(x)}" y="${y}" width="${er + 4}" height="${h}" rx="6" fill="#f9a8d4"/>` +
    `<rect x="${f(x + er)}" y="${y}" width="${band}" height="${h}" fill="#94a3b8"/>` +
    `<rect x="${f(x + er + band)}" y="${y}" width="${f(bodyW)}" height="${h}" fill="${color}"/>` +
    `<rect x="${f(x + er + band)}" y="${y + 9}" width="${f(bodyW)}" height="8" fill="#fff" opacity=".25"/>` +
    `<polygon points="${f(tx)},${y} ${f(x + L)},${y + h / 2} ${f(tx)},${y + h}" fill="#f5d0a9"/>` +
    `<polygon points="${f(x + L - 9)},${f(y + h / 2 - 4.9)} ${f(x + L)},${y + h / 2} ${f(x + L - 9)},${f(y + h / 2 + 4.9)}" fill="${INK}"/>`
  );
}

function ribbonShape(x, y, L, color) {
  return `<rect x="${f(x)}" y="${y + 2}" width="${f(L)}" height="22" rx="7" fill="${color}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
}

function lengthThing(kind, x, y, L, color) {
  return kind === 'pencil' ? pencilShape(x, y, L, color) : ribbonShape(x, y, L, color);
}

// Every option in a set uses the same maxLen so they scale the same way.
export function lengthOption(kind, len, color, maxLen, unit = 34) {
  return svg(maxLen * unit + 8, 30, lengthThing(kind, 4, 2, len * unit, color), 'length');
}

function clipShape(x, y, unit) {
  return `<rect x="${x + 2}" y="${y}" width="${unit - 4}" height="22" rx="11" fill="none" stroke="#64748b" stroke-width="3"/><rect x="${x + 8}" y="${y + 6}" width="${unit - 16}" height="10" rx="5" fill="none" stroke="#64748b" stroke-width="3"/>`;
}

export function measureSvg(rows, unitKind, unit = 44) {
  const maxLen = Math.max(...rows.map((r) => r.len));
  const w = maxLen * unit + 8, rowH = 96;
  let b = '';
  rows.forEach((r, i) => {
    const y = 4 + i * rowH;
    b += lengthThing(r.kind, 4, y, r.len * unit, r.color);
    for (let k = 0; k < r.len; k++) {
      const x = 4 + k * unit, uy = y + 38;
      b +=
        unitKind === 'cube'
          ? `<rect x="${x + 1}" y="${uy}" width="${unit - 2}" height="${unit - 2}" rx="4" fill="${k % 2 ? '#fbbf24' : '#f59e0b'}" stroke="#b45309" stroke-width="2"/>`
          : clipShape(x, uy + 8, unit);
    }
  });
  return svg(w, rows.length * rowH - 6, b, 'measure');
}

export function rulerSvg(len, start, maxIn, color) {
  const u = 64, x0 = 24, w = x0 * 2 + maxIn * u, ry = 46;
  let b = lengthThing('pencil', x0 + start * u, 8, len * u, color);
  b += `<rect x="6" y="${ry}" width="${w - 12}" height="62" rx="6" fill="#fde68a" stroke="#b45309" stroke-width="2"/>`;
  for (let i = 0; i <= maxIn * 2; i++) {
    const x = x0 + (i * u) / 2, major = i % 2 === 0;
    b += `<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry + (major ? 24 : 14)}" stroke="${INK}" stroke-width="${major ? 3 : 2}"/>`;
    if (major) b += `<text x="${x}" y="${ry + 42}" text-anchor="middle" dominant-baseline="central" font-size="20" font-weight="800" fill="${INK}">${i / 2}</text>`;
  }
  return svg(w, ry + 66, b, 'ruler');
}

// ---------- Data ----------

export function pictureGraph(title, cats, counts, key) {
  const rows = cats
    .map((c, i) => `<tr><th><span class="g-emo">${c.e}</span>${esc(c.name)}</th><td>${`<span class="g-emo">${c.e}</span>`.repeat(counts[i])}</td></tr>`)
    .join('');
  return `<div class="graph"><div class="graph-title">${esc(title)}</div><table class="pgraph">${rows}</table><div class="graph-key">${esc(key)}</div></div>`;
}

function tallySvg(n) {
  let x = 6, b = '';
  const groups = Math.floor(n / 5), rest = n % 5;
  for (let g = 0; g < groups; g++) {
    for (let i = 0; i < 4; i++) b += line(x + i * 11, 4, x + i * 11, 40, 3.5);
    b += line(x - 5, 33, x + 38, 11, 3.5);
    x += 58;
  }
  for (let i = 0; i < rest; i++) b += line(x + i * 11, 4, x + i * 11, 40, 3.5);
  x += rest * 11;
  return svg(Math.max(x, 12), 44, b, 'tally');
}

export function tallyChart(title, cats, counts) {
  const rows = cats.map((c, i) => `<tr><th><span class="g-emo">${c.e}</span>${esc(c.name)}</th><td>${tallySvg(counts[i])}</td></tr>`).join('');
  return `<div class="graph"><div class="graph-title">${esc(title)}</div><table class="pgraph tallies">${rows}</table></div>`;
}

export function barGraph(title, cats, counts, max = 10) {
  const cw = 110, left = 40, top = 12, ph = 220;
  const w = left + cats.length * cw + 10, h = top + ph + 66;
  let b = '';
  for (let v = 0; v <= max; v++) {
    const y = top + ph - (v * ph) / max;
    b += `<line x1="${left}" y1="${f(y)}" x2="${w - 6}" y2="${f(y)}" stroke="#e2e8f0" stroke-width="1.5"/>`;
    b += `<text x="${left - 10}" y="${f(y)}" text-anchor="end" dominant-baseline="central" font-size="15" font-weight="700" fill="#475569">${v}</text>`;
  }
  cats.forEach((c, i) => {
    const x = left + i * cw + 24, bw = cw - 48, bh = (counts[i] * ph) / max;
    b += `<rect x="${x}" y="${f(top + ph - bh)}" width="${bw}" height="${f(bh)}" rx="4" fill="${['#3b82f6', '#f97316', '#22c55e'][i % 3]}"/>`;
    b += `<text x="${x + bw / 2}" y="${top + ph + 24}" text-anchor="middle" dominant-baseline="central" font-size="26">${c.e}</text>`;
    b += `<text x="${x + bw / 2}" y="${top + ph + 52}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="${INK}">${esc(c.name)}</text>`;
  });
  b += `<line x1="${left}" y1="${top + ph}" x2="${w - 6}" y2="${top + ph}" stroke="#475569" stroke-width="2"/>`;
  return `<div class="graph"><div class="graph-title">${esc(title)}</div>${svg(w, h, b, 'bars')}</div>`;
}

// ---------- 2D shapes ----------

function regular(n, r, rot = -90) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((rot + (i * 360) / n) * Math.PI) / 180;
    return [60 + r * Math.cos(a), 60 + r * Math.sin(a)];
  });
}

function scaleneTriangle() {
  let a = Math.random() * 360;
  const p = [];
  for (let i = 0; i < 3; i++) {
    const r = 42 + Math.random() * 12;
    p.push([60 + r * Math.cos((a * Math.PI) / 180), 60 + r * Math.sin((a * Math.PI) / 180)]);
    a += 100 + Math.random() * 40;
  }
  return p;
}

const ptsStr = (arr) => arr.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');

export function shape(kind, { color = pick(PALETTE), rotate = 0, outline = false } = {}) {
  const open = kind.startsWith('open-');
  const useOutline = outline || open;
  const st = useOutline
    ? `fill="none" stroke="${color}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`
    : `fill="${color}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const poly = (p) => `<polygon points="${ptsStr(p)}" ${st}/>`;
  const path = (d) => `<path d="${d}" ${st}/>`;
  let el;
  switch (kind) {
    case 'circle': el = `<circle cx="60" cy="60" r="46" ${st}/>`; break;
    case 'square': el = poly([[22, 22], [98, 22], [98, 98], [22, 98]]); break;
    case 'rectangle': el = poly([[8, 34], [112, 34], [112, 86], [8, 86]]); break;
    case 'triangle': el = poly(regular(3, 52).map(([x, y]) => [x, y + 10])); break;
    case 'right-triangle': el = poly([[22, 20], [22, 100], [100, 100]]); break;
    case 'scalene': el = poly(scaleneTriangle()); break;
    case 'hexagon': el = poly(regular(6, 50, 0)); break;
    case 'pentagon': el = poly(regular(5, 50)); break;
    case 'octagon': el = poly(regular(8, 50, 22.5)); break;
    case 'trapezoid': el = poly([[38, 32], [82, 32], [108, 88], [12, 88]]); break;
    case 'parallelogram': el = poly([[32, 34], [110, 34], [88, 86], [10, 86]]); break;
    case 'quad': el = poly([[60, 12], [102, 50], [70, 106], [16, 64]]); break;
    case 'open-triangle': el = path('M60,18 L106,98 L14,98 L33,65'); break;
    case 'curved-triangle': el = path('M60,16 L106,92 Q60,124 14,92 Z'); break;
    case 'open-rectangle': el = path('M58,34 L112,34 L112,86 L8,86 L8,34 L34,34'); break;
    case 'open-hexagon': {
      const p = regular(6, 50, 0);
      const mid = [(p[5][0] + p[0][0]) / 2, (p[5][1] + p[0][1]) / 2];
      el = path(`M${f(p[0][0])},${f(p[0][1])} ` + p.slice(1).map(([x, y]) => `L${f(x)},${f(y)}`).join(' ') + ` L${f(mid[0])},${f(mid[1])}`);
      break;
    }
    default: el = `<circle cx="60" cy="60" r="46" ${st}/>`;
  }
  const g = rotate ? `<g transform="rotate(${rotate} 60 60)">${el}</g>` : el;
  return svg(120, 120, g, 'shape');
}

// ---------- 3D shapes ----------

export function solid(kind, color = '#3b82f6') {
  const light = mix(color, '#ffffff', 0.45), dark = mix(color, '#000000', 0.25);
  const st = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`;
  const id = nextId('sg');
  let b;
  switch (kind) {
    case 'sphere':
      b = `<defs><radialGradient id="${id}" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="${mix(color, '#ffffff', 0.7)}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs><circle cx="60" cy="62" r="46" fill="url(#${id})" ${st}/>`;
      break;
    case 'cube':
      b = `<rect x="22" y="44" width="58" height="58" fill="${color}" ${st}/><polygon points="22,44 44,22 102,22 80,44" fill="${light}" ${st}/><polygon points="80,44 102,22 102,80 80,102" fill="${dark}" ${st}/>`;
      break;
    case 'rectangular prism':
      b = `<rect x="10" y="52" width="76" height="48" fill="${color}" ${st}/><polygon points="10,52 32,30 108,30 86,52" fill="${light}" ${st}/><polygon points="86,52 108,30 108,78 86,100" fill="${dark}" ${st}/>`;
      break;
    case 'cylinder':
      b = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path d="M30,30 L30,92 A30,11 0 0,0 90,92 L90,30 Z" fill="url(#${id})" ${st}/><ellipse cx="60" cy="30" rx="30" ry="11" fill="${light}" ${st}/>`;
      break;
    case 'cone':
      b = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path d="M60,14 L94,94 A34,11 0 0,1 26,94 Z" fill="url(#${id})" ${st}/>`;
      break;
    default:
      b = '';
  }
  return svg(120, 120, b, 'shape solid');
}

// ---------- Equal parts ----------

export function partition(base, kind, { shade = -1, color = '#60a5fa', fill = '#fff' } = {}) {
  let outer, border;
  let lines = [], regions = [];
  if (base === 'circle') {
    outer = `<circle cx="60" cy="60" r="48" fill="${fill}"/>`;
    border = `<circle cx="60" cy="60" r="48" fill="none" stroke="${INK}" stroke-width="4"/>`;
    const P = (deg) => [60 + 48 * Math.cos((deg * Math.PI) / 180), 60 + 48 * Math.sin((deg * Math.PI) / 180)];
    const radii = (degs) => degs.map((d) => { const [x, y] = P(d); return line(60, 60, x, y); });
    const sector = (d1, d2) => {
      const [x1, y1] = P(d1), [x2, y2] = P(d2);
      return `M60,60 L${f(x1)},${f(y1)} A48,48 0 ${d2 - d1 > 180 ? 1 : 0},1 ${f(x2)},${f(y2)} Z`;
    };
    switch (kind) {
      case 'halves': lines = [line(60, 12, 60, 108)]; regions = [sector(90, 270), sector(-90, 90)]; break;
      case 'fourths': lines = [line(60, 12, 60, 108), line(12, 60, 108, 60)]; regions = [sector(-90, 0), sector(0, 90), sector(90, 180), sector(180, 270)]; break;
      case 'thirds': lines = radii([-90, 30, 150]); regions = [sector(-90, 30), sector(30, 150), sector(150, 270)]; break;
      case 'unequal2': lines = [line(80, 60 - 43.6, 80, 60 + 43.6)]; break;
      case 'unequal3': lines = radii([-90, 0, 90]); break;
      case 'unequal4': lines = [line(74, 60 - 45.9, 74, 60 + 45.9), line(60 - 45.3, 44, 60 + 45.3, 44)]; break;
      default: break;
    }
  } else {
    const [x0, y0, w, h] = base === 'square' ? [16, 16, 88, 88] : [10, 28, 100, 64];
    outer = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${fill}"/>`;
    border = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    const vlines = (fr) => fr.map((t) => line(x0 + w * t, y0, x0 + w * t, y0 + h));
    const strips = (fr) => {
      const xs = [0, ...fr, 1];
      return xs.slice(0, -1).map((t, i) => `M${f(x0 + w * t)},${y0} H${f(x0 + w * xs[i + 1])} V${y0 + h} H${f(x0 + w * t)} Z`);
    };
    const quads = () => {
      const mx = x0 + w / 2, my = y0 + h / 2;
      return [
        `M${x0},${y0} H${mx} V${my} H${x0} Z`, `M${mx},${y0} H${x0 + w} V${my} H${mx} Z`,
        `M${x0},${my} H${mx} V${y0 + h} H${x0} Z`, `M${mx},${my} H${x0 + w} V${y0 + h} H${mx} Z`,
      ];
    };
    const coin = Math.random() < 0.5;
    switch (kind) {
      case 'halves':
        if (coin) { lines = vlines([0.5]); regions = strips([0.5]); }
        else {
          lines = [line(x0, y0 + h / 2, x0 + w, y0 + h / 2)];
          regions = [`M${x0},${y0} H${x0 + w} V${y0 + h / 2} H${x0} Z`, `M${x0},${y0 + h / 2} H${x0 + w} V${y0 + h} H${x0} Z`];
        }
        break;
      case 'fourths':
        if (coin) { lines = vlines([0.25, 0.5, 0.75]); regions = strips([0.25, 0.5, 0.75]); }
        else { lines = [line(x0 + w / 2, y0, x0 + w / 2, y0 + h), line(x0, y0 + h / 2, x0 + w, y0 + h / 2)]; regions = quads(); }
        break;
      case 'thirds': lines = vlines([1 / 3, 2 / 3]); regions = strips([1 / 3, 2 / 3]); break;
      case 'unequal2': lines = vlines([0.3]); break;
      case 'unequal3': lines = vlines([0.2, 0.55]); break;
      case 'unequal4':
        lines = coin ? vlines([0.15, 0.4, 0.7]) : [line(x0 + w * 0.35, y0, x0 + w * 0.35, y0 + h), line(x0, y0 + h * 0.68, x0 + w, y0 + h * 0.68)];
        break;
      default: break;
    }
  }
  const shaded = shade >= 0 && regions[shade] ? `<path d="${regions[shade]}" fill="${color}"/>` : '';
  return svg(120, 120, outer + shaded + lines.join('') + border, 'shape');
}

export function sharesCompare(people) {
  return `<div class="pair">${people
    .map(([name, kind]) => `<figure>${partition('circle', kind, { fill: '#fcd9a0' })}<figcaption>${esc(name)}</figcaption></figure>`)
    .join('')}</div>`;
}

// ---------- Putting shapes together ----------

export function composite(kind) {
  const cols = ['#60a5fa', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#fb923c'];
  const st = (c) => `fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  const polys = (list) => list.map((p, i) => `<polygon points="${ptsStr(p)}" ${st(cols[i % cols.length])}/>`).join('');
  let b = '';
  switch (kind) {
    case 'tri-square': b = polys([[[20, 20], [100, 20], [20, 100]], [[100, 20], [100, 100], [20, 100]]]); break;
    case 'tri-rect': b = polys([[[8, 30], [112, 30], [8, 90]], [[112, 30], [112, 90], [8, 90]]]); break;
    case 'sq-rect': b = polys([[[10, 35], [60, 35], [60, 85], [10, 85]], [[60, 35], [110, 35], [110, 85], [60, 85]]]); break;
    case 'trap-hex': {
      const p = regular(6, 50, 0);
      b = polys([[p[3], p[4], p[5], p[0]], [p[3], p[0], p[1], p[2]]]);
      break;
    }
    case 'semi-circle':
      b = `<path d="M12,60 A48,48 0 0,1 108,60 Z" ${st(cols[0])}/><path d="M12,60 A48,48 0 0,0 108,60 Z" ${st(cols[1])}/>`;
      break;
    case 'tri-tri': b = polys([[[60, 14], [60, 100], [12, 100]], [[60, 14], [108, 100], [60, 100]]]); break;
    case 'hex-6': {
      const p = regular(6, 50, 0);
      b = polys(p.map((pt, i) => [[60, 60], pt, p[(i + 1) % 6]]));
      break;
    }
    case 'trap-3': b = polys([[[12, 96], [60, 96], [36, 54.4]], [[36, 54.4], [60, 96], [84, 54.4]], [[60, 96], [108, 96], [84, 54.4]]]); break;
    case 'tri-4': {
      const A = [12, 100], B = [108, 100], C = [60, 16.9], AB = [60, 100], BC = [84, 58.45], CA = [36, 58.45];
      b = polys([[A, AB, CA], [AB, B, BC], [CA, BC, C], [CA, AB, BC]]);
      break;
    }
    case 'rhombus-2': b = polys([[[60, 10], [102, 60], [18, 60]], [[18, 60], [102, 60], [60, 110]]]); break;
    case 'squares-3': b = polys([0, 1, 2].map((i) => [[12 + i * 32, 44], [44 + i * 32, 44], [44 + i * 32, 76], [12 + i * 32, 76]])); break;
    case 'squares-4': b = polys([0, 1, 2, 3].map((i) => [[12 + i * 24, 48], [36 + i * 24, 48], [36 + i * 24, 72], [12 + i * 24, 72]])); break;
    default: break;
  }
  return svg(120, 120, b, 'shape');
}

export function gridRect(rows, cols) {
  const c = 34, w = cols * c + 8, h = rows * c + 8;
  let b = `<rect x="4" y="4" width="${cols * c}" height="${rows * c}" fill="#bfdbfe" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 1; i < cols; i++) b += line(4 + i * c, 4, 4 + i * c, 4 + rows * c, 2.5);
  for (let j = 1; j < rows; j++) b += line(4, 4 + j * c, 4 + cols * c, 4 + j * c, 2.5);
  return svg(w, h, b, 'grid', w * 1.6);
}

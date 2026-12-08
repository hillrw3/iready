// Question generators for 1st grade math.
//
// Every skill makes a fresh question at a difficulty level:
//   1 = Kindergarten, 2 = early 1st grade, 3 = mid 1st grade,
//   4 = late 1st grade, 5 = 2nd grade.
// Skills are grouped into the four math domains that 1st grade standards
// (and most school diagnostics) report on.

import * as V from './visuals.js';

export const DOMAINS = {
  number: { name: 'Number & Operations', kid: 'Numbers', icon: '🔢' },
  algebra: { name: 'Algebra & Algebraic Thinking', kid: 'Add & Subtract', icon: '➕' },
  measurement: { name: 'Measurement & Data', kid: 'Measure & Graphs', icon: '📏' },
  geometry: { name: 'Geometry', kid: 'Shapes', icon: '🔺' },
};
export const DOMAIN_KEYS = Object.keys(DOMAINS);
export const LEVEL_NAMES = ['', 'Kindergarten', 'Early 1st grade', 'Mid 1st grade', 'Late 1st grade', '2nd grade'];
export const LEVEL_SHORT = ['', 'K', 'Early 1', 'Mid 1', 'Late 1', '2nd'];

// ---------- helpers ----------

export const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const coin = (p = 0.5) => Math.random() < p;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const MINUS = '−';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numberWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  const h = Math.floor(n / 100), r = n % 100;
  return `${ONES[h]} hundred${r ? ' ' + numberWords(r) : ''}`;
}

function numOptions(answer, candidates, { n = 4, min = 0, max = 100000 } = {}) {
  const set = new Set([answer]);
  for (const c of shuffle(candidates)) {
    if (set.size >= n) break;
    if (Number.isInteger(c) && c >= min && c <= max) set.add(c);
  }
  for (let k = 1; set.size < n && k < 50; k++) {
    for (const c of shuffle([answer + k, answer - k])) if (set.size < n && c >= min && c <= max) set.add(c);
  }
  return [...set].sort((a, b) => a - b).map((v) => ({ label: String(v), value: v }));
}

function textOptions(correct, distractors, n = 4) {
  const out = [correct];
  for (const d of shuffle(distractors)) {
    if (out.length >= n) break;
    if (!out.includes(d)) out.push(d);
  }
  return shuffle(out).map((s) => ({ label: s, value: s }));
}

const choice = (options, layout) => ({ type: 'choice', options, ...(layout ? { layout } : {}) });
const keypad = (digits = 2) => ({ type: 'number', digits });

// "8 + ? = 13" -> "8 plus what number equals 13"
function eqSpeak(text) {
  const map = { '+': 'plus', [MINUS]: 'minus', '=': 'equals', '?': 'what number', '<': 'is less than', '>': 'is greater than' };
  return cap(text.split(' ').map((t) => map[t] ?? t).join(' '));
}

function evalExpr(s) {
  const t = s.split(' ');
  let v = Number(t[0]);
  for (let i = 1; i < t.length; i += 2) v = t[i] === '+' ? v + Number(t[i + 1]) : v - Number(t[i + 1]);
  return v;
}

// Pick `count` different numbers in [min, max] that are at least `gap` apart.
function spacedValues(count, min, max, gap) {
  for (let tries = 0; tries < 200; tries++) {
    const vals = [];
    for (const v of shuffle(range(min, max))) {
      if (vals.every((x) => Math.abs(x - v) >= gap)) vals.push(v);
      if (vals.length === count) return shuffle(vals);
    }
  }
  return range(0, count - 1).map((i) => min + i * gap);
}

function makeTenExplain(parts) {
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      if (parts[i] + parts[j] === 10) {
        const other = parts[3 - i - j];
        return `${parts[i]} + ${parts[j]} = 10. 10 + ${other} = ${10 + other}.`;
      }
    }
  }
  return null;
}

// ---------- word banks ----------

const OBJECTS = [
  { e: '🍎', one: 'apple', many: 'apples' },
  { e: '⭐', one: 'star', many: 'stars' },
  { e: '🐟', one: 'fish', many: 'fish' },
  { e: '🎈', one: 'balloon', many: 'balloons' },
  { e: '🍪', one: 'cookie', many: 'cookies' },
  { e: '🐞', one: 'ladybug', many: 'ladybugs' },
  { e: '🌸', one: 'flower', many: 'flowers' },
  { e: '🦆', one: 'duck', many: 'ducks' },
  { e: '🐸', one: 'frog', many: 'frogs' },
  { e: '🍓', one: 'strawberry', many: 'strawberries' },
  { e: '🚗', one: 'car', many: 'cars' },
  { e: '🐝', one: 'bee', many: 'bees' },
  { e: '🧁', one: 'cupcake', many: 'cupcakes' },
  { e: '🐢', one: 'turtle', many: 'turtles' },
  { e: '🐚', one: 'shell', many: 'shells' },
  { e: '🦋', one: 'butterfly', many: 'butterflies' },
];

const WP = [
  { e: '🍎', one: 'apple', many: 'apples' },
  { e: '🍪', one: 'cookie', many: 'cookies' },
  { e: '🎈', one: 'balloon', many: 'balloons' },
  { e: '🐚', one: 'shell', many: 'shells' },
  { e: '🖍️', one: 'crayon', many: 'crayons' },
  { e: '⭐', one: 'sticker', many: 'stickers' },
  { e: '🚗', one: 'toy car', many: 'toy cars' },
  { e: '📕', one: 'book', many: 'books' },
  { e: '🍓', one: 'strawberry', many: 'strawberries' },
  { e: '🧁', one: 'cupcake', many: 'cupcakes' },
];

const NAMES = ['Mia', 'Leo', 'Ava', 'Sam', 'Zoe', 'Max', 'Ella', 'Ben', 'Lily', 'Omar', 'Nora', 'Jay', 'Ruby', 'Kai', 'Ivy', 'Noah', 'Rosa', 'Eli'];

const GRAPHS = [
  {
    title: 'Favorite Fruit', key: 'Each picture shows 1 kid.',
    cats: [{ e: '🍎', name: 'apples' }, { e: '🍌', name: 'bananas' }, { e: '🍇', name: 'grapes' }],
    howMany: (c) => `How many kids picked ${c.name}?`,
    most: 'Which fruit did the most kids pick?', fewest: 'Which fruit did the fewest kids pick?',
    more: (a, b) => `How many more kids picked ${a.name} than ${b.name}?`,
    total: 'How many kids picked a fruit in all?',
  },
  {
    title: 'Weather This Month', key: 'Each picture shows 1 day.',
    cats: [{ e: '☀️', name: 'sunny' }, { e: '🌧️', name: 'rainy' }, { e: '☁️', name: 'cloudy' }],
    howMany: (c) => `How many days were ${c.name}?`,
    most: 'Which kind of day happened the most?', fewest: 'Which kind of day happened the fewest times?',
    more: (a, b) => `How many more days were ${a.name} than ${b.name}?`,
    total: 'How many days are shown in all?',
  },
  {
    title: 'Class Pet Vote', key: 'Each picture shows 1 vote.',
    cats: [{ e: '🐶', name: 'dogs' }, { e: '🐱', name: 'cats' }, { e: '🐰', name: 'bunnies' }],
    howMany: (c) => `How many kids voted for ${c.name}?`,
    most: 'Which pet got the most votes?', fewest: 'Which pet got the fewest votes?',
    more: (a, b) => `How many more kids voted for ${a.name} than ${b.name}?`,
    total: 'How many kids voted in all?',
  },
  {
    title: 'Favorite Sport', key: 'Each picture shows 1 kid.',
    cats: [{ e: '⚽', name: 'soccer' }, { e: '🏀', name: 'basketball' }, { e: '⚾', name: 'baseball' }],
    howMany: (c) => `How many kids picked ${c.name}?`,
    most: 'Which sport did the most kids pick?', fewest: 'Which sport did the fewest kids pick?',
    more: (a, b) => `How many more kids picked ${a.name} than ${b.name}?`,
    total: 'How many kids picked a sport in all?',
  },
];

const SHAPE_FACTS = {
  circle: 'A circle is round. It has no sides and no corners.',
  square: 'A square has 4 sides that are all the same length and 4 square corners.',
  triangle: 'A triangle is a closed shape with 3 straight sides and 3 corners.',
  rectangle: 'A rectangle has 4 straight sides and 4 square corners.',
  hexagon: 'A hexagon is a closed shape with 6 straight sides and 6 corners.',
  trapezoid: 'A trapezoid has 4 straight sides. Its top and bottom sides go the same way, like train tracks.',
  pentagon: 'A pentagon has 5 straight sides and 5 corners.',
};
const SIDES = { triangle: 3, square: 4, rectangle: 4, trapezoid: 4, pentagon: 5, hexagon: 6 };

const SOLID_FACTS = {
  sphere: 'A sphere is round like a ball. It has no flat faces.',
  cube: 'A cube has 6 flat faces that are all squares.',
  cylinder: 'A cylinder has 2 flat faces that are circles, like a can.',
  cone: 'A cone has 1 flat face that is a circle and a point at the top.',
  'rectangular prism': 'A rectangular prism is shaped like a box.',
};
const SOLID_OBJECTS = {
  sphere: [['⚽', 'soccer ball'], ['🏀', 'basketball'], ['🌍', 'globe']],
  cylinder: [['🥫', 'can'], ['🔋', 'battery']],
  cube: [['🎲', 'number cube'], ['🧊', 'ice cube']],
  cone: [['🍦', 'ice cream cone']],
  'rectangular prism': [['📦', 'box']],
};

const PART_LABEL = {
  halves: '2 equal parts', unequal2: '2 parts that are not equal',
  thirds: '3 equal parts', unequal3: '3 parts that are not equal',
  fourths: '4 equal parts', unequal4: '4 parts that are not equal',
};

const fmtTime = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const nextH = (h) => (h % 12) + 1;
const prevH = (h) => ((h + 10) % 12) + 1;
function timeWords(h, m) {
  if (m === 0) return `${numberWords(h)} o'clock`;
  if (m < 10) return `${numberWords(h)} oh ${numberWords(m)}`;
  return `${numberWords(h)} ${numberWords(m)}`;
}

// ---------- skills ----------

export const SKILLS = [
  // ===== Number & Operations =====
  {
    id: 'count-objects', domain: 'number', name: 'Counting objects', levels: [1, 2],
    gen(level) {
      const o = pick(OBJECTS);
      const n = level === 1 ? rand(3, 10) : rand(11, 20);
      return {
        prompt: `How many ${o.many} are there?`,
        speak: `Count the ${o.many}. How many ${o.many} are there?`,
        visual: V.emojiGrid(o.e, n, 5),
        input: level === 1 ? choice(numOptions(n, [n - 1, n + 1, n + 2, n - 2], { min: 1 })) : keypad(2),
        answer: n,
        explain: `There are ${n} ${o.many}.`,
      };
    },
  },
  {
    id: 'ten-frames', domain: 'number', name: 'Ten frames', levels: [1, 2],
    gen(level) {
      const n = level === 1 ? rand(1, 10) : rand(11, 20);
      return {
        prompt: 'How many dots are there?',
        speak: level === 1 ? 'Look at the ten frame. How many dots are there?' : 'Look at the ten frames. How many dots are there in all?',
        visual: V.tenFrames(n),
        input: choice(numOptions(n, level === 1 ? [n - 1, n + 1, 10 - n, n + 2] : [n - 10, n + 1, n - 1, n + 10], { min: 1 })),
        answer: n,
        explain: level === 1 ? `There are ${n} dots.` : `The first frame has 10 dots and the second has ${n - 10}. 10 + ${n - 10} = ${n}.`,
      };
    },
  },
  {
    id: 'count-sequence', domain: 'number', name: 'Counting in order', levels: [1, 4],
    gen(level) {
      let start;
      if (level === 1) start = rand(1, 7);
      else if (level === 2) start = rand(8, 27);
      else if (level === 3) start = rand(2, 9) * 10 - rand(2, 3);
      else start = pick([97, 98, 106, 107, 108, 116, 117]);
      const seq = [0, 1, 2, 3].map((i) => start + i);
      const blank = level === 1 ? 3 : pick([0, 3, 3, rand(1, 2)]);
      const answer = seq[blank];
      const shown = seq.map((v, i) => (i === blank ? null : v));
      const ask = blank === 3 ? 'What number comes next?' : blank === 0 ? `What number comes just before ${seq[1]}?` : 'What number is missing?';
      return {
        prompt: ask,
        speak: `Count. ${shown.map((v) => v ?? 'blank').join(', ')}. ${ask}`,
        visual: V.seqTiles(shown),
        input: level <= 2 ? choice(numOptions(answer, [answer + 1, answer - 1, answer + 10, answer + 2], { min: 0 })) : keypad(3),
        answer,
        explain: `Count up by 1: ${seq.join(', ')}.`,
      };
    },
  },
  {
    id: 'skip-count', domain: 'number', name: 'Skip counting', levels: [2, 4],
    gen(level) {
      let step, start;
      if (level === 2) { step = 10; start = 10 * rand(1, 4); }
      else if (level === 3) { step = pick([5, 2]); start = step * rand(1, 5); }
      else { step = 10; start = coin() ? rand(1, 9) + 10 * rand(0, 4) : 10 * rand(6, 8); }
      const seq = [0, 1, 2, 3].map((i) => start + i * step);
      const answer = start + 4 * step;
      const W = { 2: 'twos', 5: 'fives', 10: 'tens' };
      const lead = start % step === 0 ? `Count by ${W[step]}.` : `The numbers go up by ${step} each time.`;
      return {
        prompt: 'What number comes next?',
        speak: `${lead} ${seq.join(', ')}, blank. What number comes next?`,
        visual: V.seqTiles([...seq, null]),
        input: choice(numOptions(answer, [seq[3] + 1, answer + step, answer + 1, answer - 1])),
        answer,
        explain: `Count by ${step}s: ${[...seq, answer].join(', ')}.`,
      };
    },
  },
  {
    id: 'read-numbers', domain: 'number', name: 'Reading and writing numbers', levels: [1, 4],
    gen(level) {
      let n, cands;
      if (level === 1) { n = rand(0, 10); cands = range(0, 10); }
      else if (level === 2) { n = rand(11, 19); const d = n - 10; cands = [d * 10 + 1, d, 100 + d, n + 1, n - 1]; }
      else if (level === 3) { const t = rand(2, 9), o = rand(1, 9); n = t * 10 + o; cands = [o * 10 + t, t * 100 + o, t * 10, n + 10, n - 10]; }
      else {
        const r = rand(0, 20);
        n = 100 + r;
        cands = r === 0 ? [10, 1000, 1, 110] : [Number(`100${r}`), r < 10 ? 100 + r * 10 : 100 + (r % 10) * 10 + Math.floor(r / 10), n + 10, 10 + r];
      }
      const w = numberWords(n);
      return {
        prompt: `Which number is <b>${w}</b>?`,
        speak: `Which number is ${w}?`,
        visual: '',
        input: choice(numOptions(n, cands, { min: 0 })),
        answer: n,
        explain: `${cap(w)} is written ${n}.`,
      };
    },
  },
  {
    id: 'base-ten-blocks', domain: 'number', name: 'Tens and ones blocks', levels: [2, 5],
    gen(level) {
      let h = 0, t, o;
      if (level === 2) { t = 1; o = rand(1, 9); }
      else if (level === 3) { t = rand(2, 9); o = rand(0, 9); }
      else if (level === 4) { t = rand(2, 7); o = rand(10, 15); }
      else { h = rand(1, 3); t = rand(0, 9); o = rand(0, 9); }
      const n = h * 100 + t * 10 + o;
      const key = h ? 'Each big square is 100. Each long block is 10. Each small cube is 1.' : 'Each long block is 10. Each small cube is 1.';
      let explain;
      if (level === 4) explain = `${t} tens is ${t * 10}. ${o} ones is ${o}. ${t * 10} + ${o} = ${n}.`;
      else if (h) explain = `${plural(h, 'hundred', 'hundreds')}, ${plural(t, 'ten', 'tens')}, and ${plural(o, 'one', 'ones')} make ${n}.`;
      else explain = `${plural(t, 'ten', 'tens')} and ${plural(o, 'one', 'ones')} make ${n}.`;
      return {
        prompt: 'What number do the blocks show?',
        speak: `${key} What number do the blocks show?`,
        visual: V.baseTen(h, t, o),
        input: level <= 3 ? choice(numOptions(n, [o * 10 + t, t + o, n + 10, n - 10, n + 1], { min: 1 })) : keypad(3),
        answer: n,
        explain,
      };
    },
  },
  {
    id: 'place-value', domain: 'number', name: 'Place value', levels: [2, 5],
    gen(level) {
      if (level === 2) {
        const o = pick([0, 2, 3, 4, 5, 6, 7, 8, 9]), n = 10 + o;
        return {
          prompt: `What number is <b>1 ten and ${o} ones</b>?`, speak: `What number is 1 ten and ${o} ones?`, visual: '',
          input: choice(numOptions(n, [o * 10 + 1, 1 + o, 100 + o, n + 10])), answer: n,
          explain: `1 ten is 10. 10 and ${o} more is ${n}.`,
        };
      }
      if (level === 3) {
        const t = rand(2, 9), o = rand(1, 9), n = t * 10 + o;
        if (coin()) {
          return {
            prompt: `How many tens are in <b>${n}</b>?`, speak: `How many tens are in ${n}?`, visual: '',
            input: choice(numOptions(t, [o, t * 10, n])), answer: t,
            explain: `${n} is ${t} tens and ${plural(o, 'one', 'ones')}.`,
          };
        }
        return {
          prompt: `What number has <b>${t} tens and ${plural(o, 'one', 'ones')}</b>?`, speak: `What number has ${t} tens and ${plural(o, 'one', 'ones')}?`, visual: '',
          input: choice(numOptions(n, [o * 10 + t, t + o, t * 10, n + 10])), answer: n,
          explain: `${t} tens is ${t * 10}. ${t * 10} + ${o} = ${n}.`,
        };
      }
      if (level === 4) {
        const t = rand(2, 9);
        let o = rand(2, 9);
        if (o === t) o = t === 9 ? 8 : t + 1;
        const n = t * 10 + o;
        if (coin()) {
          return {
            prompt: `What number is <b>${o} ones and ${t} tens</b>?`, speak: `What number is ${o} ones and ${t} tens?`, visual: '',
            input: choice(numOptions(n, [o * 10 + t, t + o, n + 1, n - 10])), answer: n,
            explain: `${t} tens is ${t * 10}. ${t * 10} + ${o} = ${n}.`,
          };
        }
        const right = `${t} tens and ${o} ones`;
        const wrong = [`${o} tens and ${t} ones`, `${t} tens and ${o === 9 ? 8 : o + 1} ones`, `${t === 9 ? 8 : t + 1} tens and ${o} ones`];
        return {
          prompt: `Which is the same as <b>${n}</b>?`, speak: `Which is the same as ${n}?`, visual: '',
          input: choice(textOptions(right, wrong), 'col'), answer: right,
          explain: `${n} has ${t} tens and ${o} ones.`,
        };
      }
      if (coin()) {
        const h = rand(1, 9), t = rand(0, 9), o = rand(1, 9), n = h * 100 + t * 10 + o;
        const words = `${plural(h, 'hundred', 'hundreds')}, ${plural(t, 'ten', 'tens')}, and ${plural(o, 'one', 'ones')}`;
        return {
          prompt: `What number is <b>${words}</b>?`, speak: `What number is ${words}?`, visual: '',
          input: choice(numOptions(n, [h * 100 + o * 10 + t, o * 100 + t * 10 + h, h * 10 + o, h + t + o], { min: 1, max: 999 })), answer: n,
          explain: `${h * 100} + ${t * 10} + ${o} = ${n}.`,
        };
      }
      const t = rand(2, 9), o = rand(0, 8), n = t * 10 + o;
      const right = `${t - 1} tens and ${o + 10} ones`;
      const wrong = [`${t} tens and ${o + 10} ones`, `${t - 1} tens and ${o} ones`, `${o + 10} tens and ${t - 1} ones`];
      return {
        prompt: `Which is another way to make <b>${n}</b>?`, speak: `Which is another way to make ${n}?`, visual: '',
        input: choice(textOptions(right, wrong), 'col'), answer: right,
        explain: `${t - 1} tens is ${(t - 1) * 10}. ${(t - 1) * 10} + ${o + 10} = ${n}.`,
      };
    },
  },
  {
    id: 'compare-numbers', domain: 'number', name: 'Comparing numbers', levels: [1, 5],
    gen(level) {
      if (level <= 2) {
        const more = coin();
        if (level === 1 && coin()) {
          const o = pick(OBJECTS);
          const a = rand(1, 8);
          let b = rand(1, 8);
          while (Math.abs(a - b) < 2) b = rand(1, 8);
          const word = more ? 'more' : 'fewer';
          const opts = [a, b].map((n, i) => ({ label: `group of ${n}`, value: i, html: V.emojiGrid(o.e, n, 4, Infinity, 'small') }));
          const answer = (more ? a > b : a < b) ? 0 : 1;
          const hi = Math.max(a, b), lo = Math.min(a, b);
          return {
            prompt: `Which group has ${word} ${o.many}?`, speak: `Which group has ${word} ${o.many}?`, visual: '',
            input: choice(opts, 'row'), answer,
            explain: more ? `${hi} is more than ${lo}.` : `${lo} is fewer than ${hi}.`,
          };
        }
        const [lo, hi] = level === 1 ? [0, 10] : [10, 20];
        const nums = new Set();
        while (nums.size < (level === 1 ? 2 : 3)) nums.add(rand(lo, hi));
        const arr = [...nums].sort((x, y) => x - y);
        const ans = more ? arr[arr.length - 1] : arr[0];
        const two = arr.length === 2;
        const ask = two ? (more ? 'Which number is greater?' : 'Which number is less?') : more ? 'Which number is the greatest?' : 'Which number is the least?';
        const other = arr.find((v) => v !== ans);
        return {
          prompt: ask, speak: ask, visual: '',
          input: choice(arr.map((v) => ({ label: String(v), value: v }))), answer: ans,
          explain: two ? `${ans} is ${more ? 'greater' : 'less'} than ${other}.` : `${ans} is the ${more ? 'greatest' : 'least'} number.`,
        };
      }
      let a, b;
      if (level === 3) {
        a = rand(10, 99);
        do { b = rand(10, 99); } while (Math.floor(a / 10) === Math.floor(b / 10));
        if (coin(0.15)) b = a;
      } else if (level === 4) {
        const r = Math.random();
        if (r < 0.4) { const t = rand(1, 9); a = t * 10 + rand(0, 9); do { b = t * 10 + rand(0, 9); } while (b === a); }
        else if (r < 0.75) { const x = rand(1, 9); let y = rand(1, 9); if (y === x) y = x === 9 ? 8 : x + 1; a = x * 10 + y; b = y * 10 + x; }
        else { a = b = rand(10, 99); }
      } else {
        const hd = rand(1, 9);
        a = hd * 100 + rand(0, 99);
        if (coin(0.85)) { do { b = hd * 100 + rand(0, 99); } while (b === a); } else b = a;
      }
      if (coin()) [a, b] = [b, a];
      const sym = a < b ? '<' : a > b ? '>' : '=';
      const words = { '<': 'is less than', '>': 'is greater than', '=': 'is equal to' };
      return {
        prompt: 'Which symbol makes this true?',
        speak: `Which symbol makes this true? ${a}, blank, ${b}.`,
        visual: V.eq(`${a} ? ${b}`),
        input: choice([{ label: '<', value: '<' }, { label: '>', value: '>' }, { label: '=', value: '=' }]),
        answer: sym,
        explain: `${a} ${words[sym]} ${b}, so ${a} ${sym} ${b}.`,
      };
    },
  },
  {
    id: 'ten-more-less', domain: 'number', name: '10 more and 10 less', levels: [3, 5],
    gen(level) {
      let n, delta;
      if (level === 3) { delta = pick([10, 10, -10]); n = delta > 0 ? rand(10, 89) : 10 * rand(2, 9); }
      else if (level === 4) { delta = pick([10, -10]); n = delta > 0 ? rand(10, 89) : rand(20, 99); }
      else { delta = pick([100, -100, 10, -10]); n = rand(110, 889); }
      const answer = n + delta;
      const phrase = `${Math.abs(delta)} ${delta > 0 ? 'more' : 'less'} than ${n}`;
      return {
        prompt: `What is <b>${phrase}</b>?`, speak: `What is ${phrase}?`,
        visual: level === 3 ? V.baseTen(0, Math.floor(n / 10), n % 10) : '',
        input: level === 3 ? choice(numOptions(answer, [n + Math.sign(delta), n - delta, answer + 10 * Math.sign(delta), n], { min: 0 })) : keypad(3),
        answer,
        explain: `${n} ${delta > 0 ? '+' : MINUS} ${Math.abs(delta)} = ${answer}.`,
      };
    },
  },
  {
    id: 'number-line', domain: 'number', name: 'Number lines', levels: [2, 4],
    gen(level) {
      let start, step;
      if (level === 2) { start = 0; step = 1; }
      else if (level === 3) { start = 10 * rand(1, 8); step = 1; }
      else { start = 0; step = 10; }
      const values = Array.from({ length: 11 }, (_, i) => start + i * step);
      const missing = rand(1, 9), answer = values[missing];
      return {
        prompt: 'What number goes in the box?',
        speak: 'Look at the number line. What number goes in the box?',
        visual: V.numberLine(values, missing),
        input: choice(numOptions(answer, [answer + step, answer - step, answer + 1, answer + 10, answer - 1], { min: 0 })),
        answer,
        explain: `The numbers count by ${step === 10 ? 'tens' : 'ones'}: ${values[missing - 1]}, ${answer}, ${values[missing + 1]}.`,
      };
    },
  },
  {
    id: 'two-digit-math', domain: 'number', name: 'Adding and subtracting 2-digit numbers', levels: [3, 5],
    gen(level) {
      let a, b, op;
      if (level === 3) {
        op = '+';
        if (coin()) { a = rand(11, 79); b = 10 * rand(1, Math.floor((99 - a) / 10)); }
        else { a = 10 * rand(1, 8) + rand(0, 7); b = rand(1, 9 - (a % 10)); }
      } else if (level === 4) {
        if (coin()) { op = '+'; const o = rand(3, 9); a = 10 * rand(1, 8) + o; b = rand(10 - o, 9); }
        else { op = MINUS; a = 10 * rand(2, 9); b = 10 * rand(1, a / 10 - 1); }
      } else if (coin()) {
        op = '+';
        const ao = rand(1, 9), bo = rand(10 - ao, 9), at = rand(1, 7), bt = rand(1, 8 - at);
        a = at * 10 + ao; b = bt * 10 + bo;
      } else {
        op = MINUS;
        const ao = rand(0, 8), bo = rand(ao + 1, 9), at = rand(3, 9), bt = rand(1, at - 1);
        a = at * 10 + ao; b = bt * 10 + bo;
      }
      const answer = op === '+' ? a + b : a - b;
      const vert = level >= 4 && coin();
      return {
        prompt: op === '+' ? 'Add.' : 'Subtract.',
        speak: `What is ${a} ${op === '+' ? 'plus' : 'minus'} ${b}?`,
        visual: vert ? V.vertical(a, op, b) : V.eq(`${a} ${op} ${b} = ?`),
        input: keypad(3),
        answer,
        explain: `${a} ${op} ${b} = ${answer}.`,
      };
    },
  },

  // ===== Algebra & Algebraic Thinking =====
  {
    id: 'add-pictures', domain: 'algebra', name: 'Adding with pictures', levels: [1, 2],
    gen(level) {
      const o = pick(OBJECTS), max = level === 1 ? 5 : 10;
      const a = rand(1, max - 1), b = rand(1, max - a), sum = a + b;
      return {
        prompt: `How many ${o.many} in all?`,
        speak: `${plural(a, o.one, o.many)} and ${plural(b, o.one, o.many)}. How many ${o.many} are there in all?`,
        visual: V.picAdd(o.e, a, b) + V.eq(`${a} + ${b} = ?`, 'small'),
        input: choice(numOptions(sum, [sum + 1, sum - 1, a, b, sum + 2], { min: 1 })),
        answer: sum,
        explain: `${a} + ${b} = ${sum}.`,
      };
    },
  },
  {
    id: 'subtract-pictures', domain: 'algebra', name: 'Subtracting with pictures', levels: [1, 2],
    gen(level) {
      const o = pick(OBJECTS);
      const total = level === 1 ? rand(3, 5) : rand(6, 10), take = rand(1, total - 1), left = total - take;
      return {
        prompt: `How many ${o.many} are left?`,
        speak: `There are ${plural(total, o.one, o.many)}. ${take} ${take === 1 ? 'goes' : 'go'} away. How many ${o.many} are left?`,
        visual: V.emojiGrid(o.e, total, 5, left) + V.eq(`${total} ${MINUS} ${take} = ?`, 'small'),
        input: choice(numOptions(left, [left + 1, left - 1, total, take, total + take], { min: 0 })),
        answer: left,
        explain: `${total} ${MINUS} ${take} = ${left}.`,
      };
    },
  },
  {
    id: 'addition-facts', domain: 'algebra', name: 'Addition facts', levels: [1, 4],
    gen(level) {
      if (level === 4) {
        let parts;
        if (coin()) { const x = rand(1, 9); parts = shuffle([x, 10 - x, rand(1, 9)]); }
        else parts = [rand(1, 7), rand(1, 7), rand(1, 6)];
        const sum = parts[0] + parts[1] + parts[2];
        return {
          prompt: 'Add.', speak: `What is ${parts.join(' plus ')}?`,
          visual: V.eq(`${parts.join(' + ')} = ?`), input: keypad(2), answer: sum,
          explain: makeTenExplain(parts) || `${parts.join(' + ')} = ${sum}.`,
        };
      }
      let a, b;
      if (level === 1) { a = rand(1, 4); b = rand(0, 5 - a); }
      else if (level === 2) { a = rand(1, 9); b = rand(1, 10 - a); }
      else { a = rand(2, 9); b = rand(11 - a, 9); }
      const sum = a + b, vert = level >= 2 && coin(0.35);
      return {
        prompt: 'Add.', speak: `What is ${a} plus ${b}?`,
        visual: vert ? V.vertical(a, '+', b) : V.eq(`${a} + ${b} = ?`),
        input: level === 1 ? choice(numOptions(sum, [sum + 1, sum - 1, sum + 2], { min: 0 })) : keypad(2),
        answer: sum,
        explain: level === 3 ? `Make a 10 to help. ${a} + ${10 - a} = 10, and ${b - (10 - a)} more is ${sum}. So ${a} + ${b} = ${sum}.` : `${a} + ${b} = ${sum}.`,
      };
    },
  },
  {
    id: 'subtraction-facts', domain: 'algebra', name: 'Subtraction facts', levels: [1, 4],
    gen(level) {
      let a, b;
      if (level === 1) { a = rand(2, 5); b = rand(1, a); }
      else if (level === 2) { a = rand(5, 10); b = rand(1, a - 1); }
      else if (level === 3) { a = rand(11, 18); b = rand(a - 9, 9); }
      else { a = rand(12, 20); b = coin(0.3) ? 10 : rand(4, 9); }
      const diff = a - b, vert = level >= 2 && coin(0.35);
      return {
        prompt: 'Subtract.', speak: `What is ${a} minus ${b}?`,
        visual: vert ? V.vertical(a, MINUS, b) : V.eq(`${a} ${MINUS} ${b} = ?`),
        input: level === 1 ? choice(numOptions(diff, [diff + 1, diff - 1, a + b, a], { min: 0 })) : keypad(2),
        answer: diff,
        explain: level >= 3 ? `Think addition: ${b} + ${diff} = ${a}. So ${a} ${MINUS} ${b} = ${diff}.` : `${a} ${MINUS} ${b} = ${diff}.`,
      };
    },
  },
  {
    id: 'missing-number', domain: 'algebra', name: 'Missing numbers in equations', levels: [2, 5],
    gen(level) {
      let text, answer;
      if (level === 2) { const c = rand(4, 10), a = rand(1, c - 1); answer = c - a; text = `${a} + ? = ${c}`; }
      else if (level === 3) { const a = rand(3, 9), b = rand(11 - a, 9), c = a + b; answer = b; text = coin() ? `${a} + ? = ${c}` : `? + ${a} = ${c}`; }
      else if (level === 4) {
        const form = rand(0, 2);
        if (form === 0) { const c = rand(11, 18), d = rand(c - 9, 9); answer = c - d; text = `${c} ${MINUS} ? = ${d}`; }
        else if (form === 1) { const b = rand(2, 9), d = rand(2, 9); answer = b + d; text = `? ${MINUS} ${b} = ${d}`; }
        else { const a = rand(3, 9), c = rand(a + 2, 18); answer = c - a; text = `${c} = ${a} + ?`; }
      } else {
        const form = rand(0, 2);
        if (form === 0) { const a = rand(1, 6), c = rand(a + 1, 9); answer = (c - a) * 10; text = `${a * 10} + ? = ${c * 10}`; }
        else if (form === 1) { const b = rand(11, 49), add = 10 * rand(1, 4); answer = b; text = `? + ${add} = ${b + add}`; }
        else { const c = 10 * rand(4, 9), d = 10 * rand(1, c / 10 - 1); answer = c - d; text = `${c} ${MINUS} ? = ${d}`; }
      }
      return {
        prompt: 'What number goes in the box?', speak: `${eqSpeak(text)}?`,
        visual: V.eq(text), input: keypad(2), answer,
        explain: `${text.replace('?', answer)}.`,
      };
    },
  },
  {
    id: 'make-ten', domain: 'algebra', name: 'Making 10', levels: [1, 3],
    gen(level) {
      if (level === 1) {
        const n = rand(1, 9);
        return {
          prompt: 'How many more dots make 10?',
          speak: `There are ${n} dots. How many more dots do you need to make 10?`,
          visual: V.tenFrames(n, '#2f80ed'),
          input: choice(numOptions(10 - n, [n, 11 - n, 9 - n, 10], { min: 1, max: 10 })),
          answer: 10 - n,
          explain: `${n} + ${10 - n} = 10.`,
        };
      }
      if (level === 2) {
        if (coin()) {
          const a = rand(1, 9);
          return {
            prompt: 'What number goes in the box?', speak: `${a} plus what number equals 10?`,
            visual: V.eq(`${a} + ? = 10`), input: choice(numOptions(10 - a, [a, 10 + a, 11 - a, 9 - a], { min: 0 })),
            answer: 10 - a, explain: `${a} + ${10 - a} = 10.`,
          };
        }
        const x = rand(1, 9), right = `${x} and ${10 - x}`;
        const wrong = [], seen = new Set();
        while (wrong.length < 3) {
          const p = rand(1, 9), q = rand(1, 9), key = `${Math.min(p, q)}-${Math.max(p, q)}`;
          if (p + q !== 10 && Math.abs(p + q - 10) <= 2 && !seen.has(key)) { seen.add(key); wrong.push(`${p} and ${q}`); }
        }
        return {
          prompt: 'Which two numbers make 10?', speak: 'Which two numbers make 10?', visual: '',
          input: choice(textOptions(right, wrong), 'row'), answer: right, quietChoices: true,
          explain: `${x} + ${10 - x} = 10.`,
        };
      }
      const a = rand(7, 9), b = rand(11 - a, 9), ans = a + b - 10;
      return {
        prompt: 'What number goes in the box?',
        speak: `${a} plus ${b} is the same as 10 plus what number?`,
        visual: V.eq(`${a} + ${b} = 10 + ?`),
        input: choice(numOptions(ans, [a + b, b, ans + 1, 10 - a], { min: 0 })),
        answer: ans,
        explain: `Take ${10 - a} from the ${b} to make 10 with the ${a}. ${ans} is left over, so ${a} + ${b} = 10 + ${ans}.`,
      };
    },
  },
  {
    id: 'true-false', domain: 'algebra', name: 'True or false equations', levels: [3, 5],
    gen(level) {
      if (level === 5) {
        const a = rand(2, 9), b = rand(2, 9), c = rand(1, a + b - 1), ans = a + b - c;
        const text = `${a} + ${b} = ? + ${c}`;
        return {
          prompt: 'What number makes this true?', speak: `${eqSpeak(text)}?`,
          visual: V.eq(text), input: choice(numOptions(ans, [a + b, a + b + c, ans + 1, ans - 1], { min: 0 })), answer: ans,
          explain: `${a} + ${b} = ${a + b}, and ${ans} + ${c} = ${a + b}. Both sides are the same.`,
        };
      }
      const isTrue = coin();
      let left, right;
      if (level === 3) {
        const a = rand(1, 9), b = rand(1, 9), s = a + b, shown = isTrue ? s : s + pick([-1, 1, 2]);
        if (coin()) { left = `${shown}`; right = `${a} + ${b}`; } else { left = `${a} + ${b}`; right = `${shown}`; }
      } else {
        const a = rand(2, 9), b = rand(1, 9), s = a + b;
        if (coin()) {
          let c = rand(1, s - 1);
          if (c === a) c -= 1;
          let d = s - c;
          if (!isTrue) d += pick([-1, 1]);
          left = `${a} + ${b}`; right = `${c} + ${d}`;
        } else {
          const c = rand(0, b);
          let d = b - c;
          if (!isTrue) d += pick([-1, 1]);
          if (d < 0) d += 2;
          left = `${s} ${MINUS} ${a}`; right = `${c} + ${d}`;
        }
      }
      const lv = evalExpr(left), rv = evalExpr(right), truth = lv === rv;
      const text = `${left} = ${right}`;
      return {
        prompt: 'Is this true or false?', speak: `Is this true or false? ${eqSpeak(text)}.`,
        visual: V.eq(text),
        input: choice([{ label: 'True', value: 'True' }, { label: 'False', value: 'False' }]),
        answer: truth ? 'True' : 'False', quietChoices: true,
        explain: truth
          ? `${left} is ${lv} and ${right} is ${rv}. Both sides are the same, so it is true.`
          : `${left} is ${lv} but ${right} is ${rv}. The sides are not the same, so it is false.`,
      };
    },
  },
  {
    id: 'word-problems', domain: 'algebra', name: 'Word problems', levels: [1, 5],
    gen(level) {
      const o = pick(WP), [N, M, P] = shuffle(NAMES), pl = (n) => plural(n, o.one, o.many);
      let story, ask, answer, explain, input;
      let visual = `<div class="story-art">${o.e}</div>`;
      if (level <= 2) {
        const max = level === 1 ? 5 : 10;
        if (level === 1 || coin()) {
          const a = rand(1, max - 1), b = rand(1, max - a);
          answer = a + b;
          story = `${N} has ${pl(a)}. ${N} gets ${b} more.`;
          ask = `How many ${o.many} does ${N} have now?`;
          visual = V.picAdd(o.e, a, b);
          explain = `${a} + ${b} = ${answer}. ${N} has ${pl(answer)} now.`;
        } else {
          const a = rand(4, max), b = rand(1, a - 1);
          answer = a - b;
          story = `${N} has ${pl(a)}. ${N} gives ${b} to ${M}.`;
          ask = `How many ${o.many} does ${N} have left?`;
          visual = V.emojiGrid(o.e, a, 5, answer);
          explain = `${a} ${MINUS} ${b} = ${answer}. ${N} has ${pl(answer)} left.`;
        }
        input = level === 1 ? choice(numOptions(answer, [answer + 1, answer - 1, answer + 2], { min: 0 })) : keypad(2);
      } else if (level === 3) {
        const t = rand(0, 2);
        if (t === 0) {
          const a = rand(5, 9), b = rand(11 - a, 9);
          answer = a + b;
          story = `${N} has ${pl(a)}. ${M} has ${pl(b)}.`;
          ask = `How many ${o.many} do they have in all?`;
          explain = `${a} + ${b} = ${answer}.`;
          input = keypad(2);
        } else if (t === 1) {
          const a = rand(11, 18), b = rand(a - 9, 9);
          answer = a - b;
          story = `${N} has ${pl(a)}. ${N} gives ${b} to ${M}.`;
          ask = `How many ${o.many} does ${N} have left?`;
          explain = `${a} ${MINUS} ${b} = ${answer}.`;
          input = keypad(2);
        } else {
          const a = rand(8, 15), b = rand(2, 7), sub = coin();
          let wrong;
          if (sub) {
            story = `${N} has ${pl(a)}. ${N} gives ${b} to ${M}.`;
            answer = `${a} ${MINUS} ${b} = ${a - b}`;
            wrong = [`${a} + ${b} = ${a + b}`, `${a} ${MINUS} ${b + 1} = ${a - b - 1}`, `${b} + ${b} = ${2 * b}`];
          } else {
            story = `${N} has ${pl(a)}. ${M} gives ${N} ${b} more.`;
            answer = `${a} + ${b} = ${a + b}`;
            wrong = [`${a} ${MINUS} ${b} = ${a - b}`, `${a} + ${a} = ${2 * a}`, `${a + b} + ${b} = ${a + 2 * b}`];
          }
          ask = 'Which number sentence matches the story?';
          explain = `The story matches ${answer}.`;
          input = choice(textOptions(answer, wrong), 'col');
        }
      } else if (level === 4) {
        const t = rand(0, 3);
        if (t === 0 || t === 1) {
          const a = rand(9, 18), b = rand(3, a - 2);
          answer = a - b;
          story = `${N} has ${pl(a)}. ${M} has ${pl(b)}.`;
          if (t === 0) { ask = `How many more ${o.many} does ${N} have than ${M}?`; explain = `${a} ${MINUS} ${b} = ${answer}. ${N} has ${answer} more.`; }
          else { ask = `How many fewer ${o.many} does ${M} have than ${N}?`; explain = `${a} ${MINUS} ${b} = ${answer}. ${M} has ${answer} fewer.`; }
        } else if (t === 2) {
          const a = rand(4, 10), add = rand(2, 9), c = a + add;
          answer = add;
          story = `${N} has ${pl(a)}. ${N} gets some more. Now ${N} has ${pl(c)}.`;
          ask = `How many ${o.many} did ${N} get?`;
          explain = `${a} + ${add} = ${c}. ${N} got ${add} more.`;
        } else {
          const x = rand(1, 9);
          const parts = coin() ? shuffle([x, 10 - x, rand(1, 8)]) : [rand(2, 6), rand(2, 6), rand(2, 6)];
          answer = parts[0] + parts[1] + parts[2];
          story = `${N} has ${pl(parts[0])}. ${M} has ${pl(parts[1])}. ${P} has ${pl(parts[2])}.`;
          ask = `How many ${o.many} do they have in all?`;
          explain = `${parts.join(' + ')} = ${answer}.`;
        }
        input = keypad(2);
      } else {
        const t = rand(0, 2);
        if (t === 0) {
          const b = rand(2, 9), d = rand(2, 9);
          answer = b + d;
          story = `${N} had some ${o.many}. ${N} gave ${b} to ${M}. Now ${N} has ${pl(d)}.`;
          ask = `How many ${o.many} did ${N} have at the start?`;
          explain = `${d} + ${b} = ${answer}. ${N} had ${pl(answer)} at the start.`;
        } else if (t === 1) {
          const a = rand(12, 59), b = rand(11, Math.min(39, 99 - a));
          answer = a + b;
          story = `There are ${pl(a)} in a box. ${N} puts in ${b} more.`;
          ask = `How many ${o.many} are in the box now?`;
          explain = `${a} + ${b} = ${answer}.`;
        } else {
          const b = rand(4, 9), more = rand(3, 9);
          answer = b + more;
          story = `${M} has ${pl(b)}. ${N} has ${more} more than ${M}.`;
          ask = `How many ${o.many} does ${N} have?`;
          explain = `${b} + ${more} = ${answer}.`;
        }
        input = keypad(2);
      }
      return { prompt: `${story} <b>${ask}</b>`, speak: `${story} ${ask}`, visual, input, answer, explain, long: true, quietChoices: true };
    },
  },
  {
    id: 'related-facts', domain: 'algebra', name: 'Related facts', levels: [3, 4],
    gen(level) {
      const a = rand(2, 9);
      let b = rand(2, 9);
      if (a === b) b = a === 9 ? 8 : a + 1;
      const c = a + b;
      if (level === 3) {
        const right = `${b} + ${a}`;
        const wrong = [`${Math.max(a, b)} ${MINUS} ${Math.min(a, b)}`, `${a} + ${a}`, `${b} + ${b}`, `${c} + ${a}`];
        return {
          prompt: `Which is the same as <b>${a} + ${b}</b>?`, speak: `Which is the same as ${a} plus ${b}?`, visual: '',
          input: choice(textOptions(right, wrong), 'row'), answer: right,
          explain: `You can add in any order. ${a} + ${b} = ${c} and ${b} + ${a} = ${c}.`,
        };
      }
      const fact = `${a} + ${b} = ${c}`;
      const right = coin() ? `${c} ${MINUS} ${a} = ${b}` : `${c} ${MINUS} ${b} = ${a}`;
      let y = rand(1, 9);
      while (y === a || y === b) y = rand(1, 9);
      const big = Math.max(a, b), small = Math.min(a, b);
      const wrong = [`${big} ${MINUS} ${small} = ${big - small}`, `${c} + ${a} = ${c + a}`, `${c} ${MINUS} ${y} = ${c - y}`];
      return {
        prompt: `Which subtraction fact goes with <b>${fact}</b>?`, speak: `Which subtraction fact goes with ${a} plus ${b} equals ${c}?`, visual: '',
        input: choice(textOptions(right, wrong), 'col'), answer: right,
        explain: `${fact}, so ${c} ${MINUS} ${a} = ${b} and ${c} ${MINUS} ${b} = ${a}.`,
      };
    },
  },

  // ===== Measurement & Data =====
  {
    id: 'compare-length', domain: 'measurement', name: 'Comparing lengths', levels: [1, 3],
    gen(level) {
      const kind = pick(['pencil', 'ribbon']), cols = shuffle(V.COLORS);
      if (level === 3 && coin()) {
        const [x, y, z] = cols;
        const longest = coin();
        const story = `The ${x.name} ${kind} is longer than the ${y.name} ${kind}. The ${y.name} ${kind} is longer than the ${z.name} ${kind}.`;
        const ask = `Which ${kind} is the ${longest ? 'longest' : 'shortest'}?`;
        const target = longest ? x : z;
        return {
          prompt: `${story} <b>${ask}</b>`, speak: `${story} ${ask}`, visual: '', long: true,
          input: choice(shuffle([x, y, z]).map((c) => ({ label: `${c.name} ${kind}`, value: c.name, html: `<span class="swatch" style="background:${c.hex}"></span><span class="opt-label">${c.name}</span>` })), 'row'),
          answer: target.name,
          explain: `The ${x.name} ${kind} is longer than the ${y.name} one, and the ${y.name} one is longer than the ${z.name} one. So the ${target.name} ${kind} is the ${longest ? 'longest' : 'shortest'}.`,
        };
      }
      const count = level === 1 ? 2 : level === 2 ? 3 : 4;
      const lens = spacedValues(count, 3, 11, level === 1 ? 3 : level === 2 ? 2 : 1);
      const longest = coin();
      const target = longest ? Math.max(...lens) : Math.min(...lens);
      const maxLen = Math.max(...lens);
      const word = count === 2 ? (longest ? 'longer' : 'shorter') : longest ? 'the longest' : 'the shortest';
      const ti = lens.indexOf(target);
      return {
        prompt: `Which ${kind} is ${word}?`, speak: `Which ${kind} is ${word}?`, visual: '',
        input: choice(lens.map((len, i) => ({ label: `${cols[i].name} ${kind}`, value: cols[i].name, html: V.lengthOption(kind, len, cols[i].hex, maxLen) })), 'col'),
        answer: cols[ti].name,
        explain: `The ${cols[ti].name} ${kind} is ${word}.`,
      };
    },
  },
  {
    id: 'measure-length', domain: 'measurement', name: 'Measuring length', levels: [2, 5],
    gen(level) {
      const kind = pick(['pencil', 'ribbon']), col = pick(V.COLORS);
      if (level <= 3) {
        const unit = level === 2 ? 'cube' : pick(['cube', 'clip']);
        const n = level === 2 ? rand(2, 6) : rand(5, 10);
        const uName = unit === 'cube' ? 'cubes' : 'paper clips';
        return {
          prompt: `How many ${uName} long is the ${kind}?`, speak: `How many ${uName} long is the ${kind}?`,
          visual: V.measureSvg([{ kind, len: n, color: col.hex }], unit),
          input: level === 2 ? choice(numOptions(n, [n - 1, n + 1, n + 2], { min: 1 })) : keypad(2),
          answer: n, explain: `The ${kind} is ${n} ${uName} long.`,
        };
      }
      if (level === 4) {
        const [c1, c2] = shuffle(V.COLORS);
        const a = rand(5, 9), b = rand(2, a - 2), d = a - b;
        const rows = shuffle([{ kind: 'ribbon', len: a, color: c1.hex }, { kind: 'ribbon', len: b, color: c2.hex }]);
        const ask = `How many cubes longer is the ${c1.name} ribbon than the ${c2.name} ribbon?`;
        return {
          prompt: ask, speak: ask, visual: V.measureSvg(rows, 'cube'),
          input: choice(numOptions(d, [a, b, a + b, d + 1, d - 1], { min: 1 })), answer: d,
          explain: `The ${c1.name} ribbon is ${a} cubes long. The ${c2.name} ribbon is ${b} cubes long. ${a} ${MINUS} ${b} = ${d}.`,
        };
      }
      const n = rand(2, 6), start = coin() ? 0 : 1;
      return {
        prompt: 'How many inches long is the pencil?', speak: 'Look at the ruler. How many inches long is the pencil?',
        visual: V.rulerSvg(n, start, 8, col.hex),
        input: choice(numOptions(n, [n + 1, n - 1, n + 2], { min: 1 })), answer: n,
        explain: start
          ? `The pencil starts at 1 and ends at ${n + 1}. From 1 to ${n + 1} is ${n} inches.`
          : `The pencil starts at 0 and ends at ${n}. It is ${n} inches long.`,
      };
    },
  },
  {
    id: 'tell-time', domain: 'measurement', name: 'Telling time', levels: [1, 5],
    gen(level) {
      const h = rand(1, 12);
      if (level === 4) {
        const m = pick([0, 30, 30]);
        const target = fmtTime(h, m);
        const cands = m === 30
          ? [[h, 0], [nextH(h), 30], [prevH(h), 30], h !== 6 ? [6, h * 5] : [nextH(h), 0]]
          : [[h, 30], [nextH(h), 0], [prevH(h), 0], h !== 12 ? [12, h * 5] : [6, 0]];
        const seen = new Set([target]);
        const times = [[h, m]];
        for (const [hh, mm] of shuffle(cands)) {
          const t = fmtTime(hh, mm);
          if (!seen.has(t) && times.length < 4) { seen.add(t); times.push([hh, mm]); }
        }
        return {
          prompt: `Which clock shows <b>${target}</b>?`, speak: `Which clock shows ${timeWords(h, m)}?`, visual: '',
          input: choice(shuffle(times).map(([hh, mm]) => ({ label: fmtTime(hh, mm), value: fmtTime(hh, mm), html: V.clock(hh, mm, 150) })), 'grid'),
          answer: target,
          explain: m === 0
            ? `At ${target}, the long hand points to 12 and the short hand points to ${h}.`
            : `At ${target}, the long hand points to 6 and the short hand is between ${h} and ${nextH(h)}.`,
        };
      }
      let m = 0;
      if (level === 3) m = 30;
      if (level === 5) { m = 5 * rand(1, 11); if (m === 30) m = 35; }
      const answer = fmtTime(h, m);
      let cands;
      if (level <= 2) cands = [fmtTime(nextH(h), 0), fmtTime(prevH(h), 0), fmtTime(h, 30), fmtTime(rand(1, 12), 0), fmtTime(12, (h * 5) % 60)];
      else if (level === 3) cands = [fmtTime(nextH(h), 30), fmtTime(h, 0), fmtTime(nextH(h), 0), fmtTime(6, h * 5 === 30 ? 0 : (h * 5) % 60)];
      else cands = [fmtTime(h, m / 5), fmtTime(m >= 30 ? nextH(h) : prevH(h), m), fmtTime(h, m === 55 ? 50 : m + 5), fmtTime(h, 60 - m)];
      let explain;
      if (m === 0) explain = `The short hand points to ${h}. The long hand points to 12. It is ${answer}.`;
      else if (m === 30) explain = `The long hand points to 6, so it is half past. The short hand is between ${h} and ${nextH(h)}. It is ${answer}.`;
      else explain = `The short hand is between ${h} and ${nextH(h)}. The long hand points to ${m / 5}, which means ${m} minutes. It is ${answer}.`;
      return {
        prompt: 'What time does the clock show?', speak: 'What time does the clock show?',
        visual: V.clock(h, m), input: choice(textOptions(answer, cands.filter((c) => c !== answer), level === 1 ? 3 : 4), 'row'),
        answer, explain,
      };
    },
  },
  {
    id: 'graphs', domain: 'measurement', name: 'Reading graphs', levels: [2, 5],
    gen(level) {
      const g = pick(GRAPHS), cats = g.cats;
      const counts = spacedValues(3, 1, level === 5 ? 10 : 8, 1);
      const chart = level === 2 ? 'picture' : level === 5 ? pick(['bar', 'tally']) : pick(['picture', 'tally']);
      const visual = chart === 'picture' ? V.pictureGraph(g.title, cats, counts, g.key)
        : chart === 'tally' ? V.tallyChart(g.title, cats, counts) : V.barGraph(g.title, cats, counts, 10);
      const catOpts = () => cats.map((c) => ({ label: c.name, value: c.name, say: true, html: `<span class="opt-emoji">${c.e}</span><span class="opt-label">${c.name}</span>` }));
      if (level === 2) {
        const i = rand(0, 2);
        return {
          prompt: g.howMany(cats[i]), speak: g.howMany(cats[i]), visual,
          input: choice(numOptions(counts[i], [counts[i] + 1, counts[i] - 1, ...counts], { min: 0 })), answer: counts[i],
          explain: `The graph shows ${counts[i]} for ${cats[i].name}.`,
        };
      }
      if (level === 3) {
        const most = coin();
        const target = most ? Math.max(...counts) : Math.min(...counts);
        const i = counts.indexOf(target);
        return {
          prompt: most ? g.most : g.fewest, speak: most ? g.most : g.fewest, visual,
          input: choice(catOpts(), 'row'), answer: cats[i].name,
          explain: `${cap(cats[i].name)} has ${target}. That is the ${most ? 'most' : 'fewest'}.`,
        };
      }
      const order = [0, 1, 2].sort((x, y) => counts[y] - counts[x]);
      const [i, j] = shuffle([[order[0], order[1]], [order[0], order[2]], [order[1], order[2]]])[0];
      const d = counts[i] - counts[j];
      if (level === 4) {
        return {
          prompt: g.more(cats[i], cats[j]), speak: g.more(cats[i], cats[j]), visual,
          input: choice(numOptions(d, [counts[i], counts[j], counts[i] + counts[j], d + 1], { min: 1 })), answer: d,
          explain: `${counts[i]} ${MINUS} ${counts[j]} = ${d}.`,
        };
      }
      if (coin()) {
        const sum = counts[0] + counts[1] + counts[2];
        return { prompt: g.total, speak: g.total, visual, input: keypad(2), answer: sum, explain: `${counts.join(' + ')} = ${sum}.` };
      }
      return { prompt: g.more(cats[i], cats[j]), speak: g.more(cats[i], cats[j]), visual, input: keypad(2), answer: d, explain: `${counts[i]} ${MINUS} ${counts[j]} = ${d}.` };
    },
  },

  // ===== Geometry =====
  {
    id: 'name-shapes', domain: 'geometry', name: 'Naming shapes', levels: [1, 3],
    gen(level) {
      if (level === 3) {
        const target = pick(['triangle', 'rectangle', 'hexagon']);
        const sets = {
          triangle: ['scalene', 'open-triangle', 'curved-triangle', 'quad'],
          rectangle: ['rectangle', 'parallelogram', 'open-rectangle', 'trapezoid'],
          hexagon: ['hexagon', 'pentagon', 'octagon', 'open-hexagon'],
        };
        const labels = {
          scalene: 'triangle', 'open-triangle': 'open shape', 'curved-triangle': 'shape with a curved side', quad: '4-sided shape',
          rectangle: 'rectangle', parallelogram: 'slanted 4-sided shape', 'open-rectangle': 'open shape', trapezoid: 'trapezoid',
          hexagon: 'hexagon', pentagon: 'pentagon', octagon: 'octagon', 'open-hexagon': 'open shape',
        };
        const kinds = sets[target];
        const opts = kinds.map((k) => ({
          label: labels[k], value: k,
          html: V.shape(k, { outline: true, color: pick(V.PALETTE), rotate: k === 'rectangle' ? pick([20, 35, -25]) : rand(-25, 25) }),
        }));
        return {
          prompt: `Which shape is a <b>${target}</b>?`, speak: `Which shape is a ${target}?`, visual: '',
          input: choice(shuffle(opts), 'grid'), answer: kinds[0], explain: SHAPE_FACTS[target],
        };
      }
      const pool = level === 1 ? ['circle', 'square', 'triangle', 'rectangle'] : ['circle', 'square', 'triangle', 'rectangle', 'hexagon', 'trapezoid'];
      const target = pick(pool);
      const others = pool.filter((k) => k !== target && !(target === 'rectangle' && k === 'square'));
      const kinds = [target, ...shuffle(others).slice(0, level === 1 ? 2 : 3)];
      const draw = (k) => (level === 2 && k === 'triangle' ? pick(['triangle', 'scalene', 'right-triangle']) : k);
      const opts = kinds.map((k) => ({ label: k, value: k, html: V.shape(draw(k), { rotate: level === 2 && k !== 'circle' ? rand(-30, 30) : 0 }) }));
      return {
        prompt: `Which shape is a <b>${target}</b>?`, speak: `Which shape is a ${target}?`, visual: '',
        input: choice(shuffle(opts), 'grid'), answer: target, explain: SHAPE_FACTS[target],
      };
    },
  },
  {
    id: 'shape-attributes', domain: 'geometry', name: 'Sides, corners, and faces', levels: [2, 5],
    gen(level) {
      if (level <= 3) {
        const k = pick(level === 2 ? ['triangle', 'square', 'rectangle'] : ['pentagon', 'hexagon', 'trapezoid']);
        const what = pick(['sides', 'corners']), n = SIDES[k];
        return {
          prompt: `How many ${what} does this shape have?`, speak: `How many ${what} does this shape have?`,
          visual: V.shape(k), input: choice(numOptions(n, [n - 1, n + 1, n + 2, n - 2], { min: 0 })), answer: n,
          explain: `This ${k} has ${n} sides and ${n} corners.`,
        };
      }
      if (level === 4) {
        const riddles = [
          { text: 'I have 3 sides and 3 corners. What shape am I?', ans: 'triangle' },
          { text: 'I have 6 sides and 6 corners. What shape am I?', ans: 'hexagon' },
          { text: 'I am round. I have no sides and no corners. What shape am I?', ans: 'circle' },
          { text: 'I have 4 sides that are all the same length and 4 square corners. What shape am I?', ans: 'square' },
          { text: 'I have 4 sides and 4 square corners. 2 of my sides are long and 2 are short. What shape am I?', ans: 'rectangle' },
          { text: 'I have 5 sides and 5 corners. What shape am I?', ans: 'pentagon' },
        ];
        const r = pick(riddles);
        const pool = ['triangle', 'hexagon', 'circle', 'square', 'rectangle', 'pentagon', 'trapezoid'].filter((k) => k !== r.ans);
        const kinds = shuffle([r.ans, ...shuffle(pool).slice(0, 3)]);
        return {
          prompt: r.text, speak: r.text, visual: '', long: true,
          input: choice(kinds.map((k) => ({ label: k, value: k, say: true, html: `${V.shape(k)}<span class="opt-label">${k}</span>` })), 'grid'),
          answer: r.ans, explain: SHAPE_FACTS[r.ans],
        };
      }
      const qs = [
        { text: 'How many flat faces does a cube have?', solid: 'cube', ans: 6, cands: [4, 5, 8, 12], explain: 'A cube has 6 flat faces: top, bottom, front, back, left, and right.' },
        { text: 'How many corners does a cube have?', solid: 'cube', ans: 8, cands: [4, 6, 12], explain: 'A cube has 8 corners: 4 on the top and 4 on the bottom.' },
        { text: 'How many flat faces does a cylinder have?', solid: 'cylinder', ans: 2, cands: [0, 1, 3], explain: 'A cylinder has 2 flat faces, one on the top and one on the bottom.' },
        { text: 'How many flat faces does a cone have?', solid: 'cone', ans: 1, cands: [0, 2, 3], explain: 'A cone has 1 flat face on the bottom.' },
        { text: 'How many angles does a pentagon have?', shape: 'pentagon', ans: 5, cands: [4, 6, 10], explain: 'A pentagon has 5 angles, one at each corner.' },
        { text: 'How many angles does a hexagon have?', shape: 'hexagon', ans: 6, cands: [5, 8, 12], explain: 'A hexagon has 6 angles, one at each corner.' },
      ];
      const q = pick(qs);
      return {
        prompt: q.text, speak: q.text, visual: q.solid ? V.solid(q.solid, pick(V.PALETTE)) : V.shape(q.shape),
        input: choice(numOptions(q.ans, q.cands, { min: 0 })), answer: q.ans, explain: q.explain,
      };
    },
  },
  {
    id: 'solid-shapes', domain: 'geometry', name: '3D shapes', levels: [1, 3],
    gen(level) {
      const all = ['sphere', 'cube', 'cylinder', 'cone', 'rectangular prism'];
      if (level === 3) {
        const target = pick(all);
        const objs = [pick(SOLID_OBJECTS[target]), ...shuffle(all.filter((k) => k !== target)).slice(0, 3).map((k) => pick(SOLID_OBJECTS[k]))];
        return {
          prompt: `Which object is shaped like a <b>${target}</b>?`, speak: `Which object is shaped like a ${target}?`,
          visual: V.solid(target, pick(V.PALETTE)),
          input: choice(shuffle(objs.map(([e, name]) => ({ label: name, value: name, html: `<span class="opt-emoji big">${e}</span>` }))), 'grid'),
          answer: objs[0][1],
          explain: `The ${objs[0][1]} is shaped like a ${target}. ${SOLID_FACTS[target]}`,
        };
      }
      const target = level === 1 ? pick(['sphere', 'cube']) : pick(['cylinder', 'cone', 'rectangular prism']);
      const pool = (level === 1 ? ['sphere', 'cube', 'cylinder', 'cone'] : all).filter((k) => k !== target && !(target === 'rectangular prism' && k === 'cube'));
      const kinds = shuffle([target, ...shuffle(pool).slice(0, level === 1 ? 2 : 3)]);
      return {
        prompt: `Which shape is a <b>${target}</b>?`, speak: `Which shape is a ${target}?`, visual: '',
        input: choice(kinds.map((k) => ({ label: k, value: k, html: V.solid(k, pick(V.PALETTE)) })), 'grid'),
        answer: target, explain: SOLID_FACTS[target],
      };
    },
  },
  {
    id: 'equal-parts', domain: 'geometry', name: 'Halves, fourths, and thirds', levels: [2, 5],
    gen(level) {
      const bases = ['circle', 'rect', 'square'];
      const opts = (correct, wrongs) => shuffle([correct, ...wrongs].map((k) => ({ label: PART_LABEL[k], value: k, html: V.partition(pick(bases), k) })));
      const shaded = (kinds, labels) => {
        const k = pick(kinds);
        return {
          prompt: 'What part of the shape is shaded?', speak: 'What part of the shape is shaded?',
          visual: V.partition(pick(bases), k, { shade: 0 }),
          input: choice(labels.map(([label, value]) => ({ label, value }))), answer: k,
          explain: { halves: 'The shape has 2 equal parts and 1 is shaded. That is one half.', fourths: 'The shape has 4 equal parts and 1 is shaded. That is one fourth.', thirds: 'The shape has 3 equal parts and 1 is shaded. That is one third.' }[k],
        };
      };
      if (level === 2) {
        return {
          prompt: 'Which shape shows <b>halves</b>?', speak: 'Which shape shows halves?', visual: '',
          input: choice(opts('halves', ['unequal2', 'fourths', 'thirds']), 'grid'), answer: 'halves',
          explain: 'Halves means 2 equal parts. Both parts are the same size.',
        };
      }
      if (level === 3) {
        return {
          prompt: 'Which shape shows <b>fourths</b>?', speak: 'Which shape shows fourths?', visual: '',
          input: choice(opts('fourths', ['unequal4', 'halves', 'thirds']), 'grid'), answer: 'fourths',
          explain: 'Fourths means 4 equal parts. All 4 parts are the same size.',
        };
      }
      if (level === 4) {
        const t = rand(0, 2);
        if (t === 0) return shaded(['halves', 'fourths'], [['one half', 'halves'], ['one fourth', 'fourths'], ['one whole', 'whole']]);
        if (t === 1) {
          const [N, M] = shuffle(NAMES);
          const ask = 'Whose pieces are bigger?';
          const story = `${N} cuts a pizza into halves. ${M} cuts the same size pizza into fourths.`;
          return {
            prompt: `${story} <b>${ask}</b>`, speak: `${story} ${ask}`, long: true,
            visual: V.sharesCompare(shuffle([[N, 'halves'], [M, 'fourths']])),
            input: choice([{ label: `${N}'s pieces`, value: N }, { label: `${M}'s pieces`, value: M }, { label: 'They are the same size', value: 'same' }], 'col'),
            answer: N,
            explain: `When you cut the same pizza into more pieces, each piece is smaller. Halves are bigger than fourths, so ${N}'s pieces are bigger.`,
          };
        }
        const k = pick(['halves', 'fourths']), n = k === 'halves' ? 2 : 4;
        return {
          prompt: `How many ${k} make the whole shape?`, speak: `How many ${k} make the whole shape?`,
          visual: V.partition(pick(bases), k), input: choice(numOptions(n, [1, 2, 3, 4, 5, 8], { min: 1 })), answer: n,
          explain: `There are ${n} equal parts, so ${n} ${k} make the whole.`,
        };
      }
      if (coin()) {
        return {
          prompt: 'Which shape shows <b>thirds</b>?', speak: 'Which shape shows thirds?', visual: '',
          input: choice(opts('thirds', ['unequal3', 'halves', 'fourths']), 'grid'), answer: 'thirds',
          explain: 'Thirds means 3 equal parts. All 3 parts are the same size.',
        };
      }
      return shaded(['halves', 'thirds', 'fourths'], [['one half', 'halves'], ['one third', 'thirds'], ['one fourth', 'fourths']]);
    },
  },
  {
    id: 'compose-shapes', domain: 'geometry', name: 'Putting shapes together', levels: [3, 5],
    gen(level) {
      if (level === 3) {
        const sets = [
          { kind: 'tri-square', parts: 'triangles', ans: 'square' },
          { kind: 'tri-rect', parts: 'triangles', ans: 'rectangle' },
          { kind: 'sq-rect', parts: 'squares', ans: 'rectangle' },
          { kind: 'trap-hex', parts: 'trapezoids', ans: 'hexagon' },
          { kind: 'semi-circle', parts: 'half circles', ans: 'circle' },
          { kind: 'tri-tri', parts: 'triangles', ans: 'triangle' },
        ];
        const s = pick(sets);
        const pool = ['square', 'rectangle', 'triangle', 'circle', 'hexagon', 'trapezoid'].filter((k) => k !== s.ans && !(s.ans === 'square' && k === 'rectangle'));
        const kinds = shuffle([s.ans, ...shuffle(pool).slice(0, 3)]);
        const story = `These 2 ${s.parts} are put together.`;
        return {
          prompt: `${story} <b>What shape do they make?</b>`, speak: `${story} What shape do they make?`,
          visual: V.composite(s.kind),
          input: choice(kinds.map((k) => ({ label: k, value: k, say: true, html: `${V.shape(k, { color: '#cbd5e1' })}<span class="opt-label">${k}</span>` })), 'grid'),
          answer: s.ans, explain: `The 2 ${s.parts} make a ${s.ans}.`,
        };
      }
      if (level === 4) {
        const sets = [
          { kind: 'hex-6', part: 'triangles', whole: 'hexagon', ans: 6 },
          { kind: 'trap-3', part: 'triangles', whole: 'trapezoid', ans: 3 },
          { kind: 'tri-4', part: 'triangles', whole: 'big triangle', ans: 4 },
          { kind: 'rhombus-2', part: 'triangles', whole: 'shape', ans: 2 },
          { kind: 'squares-3', part: 'squares', whole: 'rectangle', ans: 3 },
          { kind: 'squares-4', part: 'squares', whole: 'rectangle', ans: 4 },
        ];
        const s = pick(sets);
        const ask = `How many small ${s.part} make this ${s.whole}?`;
        return {
          prompt: ask, speak: ask, visual: V.composite(s.kind),
          input: choice(numOptions(s.ans, [s.ans - 1, s.ans + 1, s.ans + 2], { min: 1 })), answer: s.ans,
          explain: `Count the ${s.part}. There are ${s.ans}.`,
        };
      }
      const r = rand(2, 3), c = rand(3, 4);
      return {
        prompt: 'How many small squares make this rectangle?', speak: 'How many small squares make this rectangle?',
        visual: V.gridRect(r, c), input: keypad(2), answer: r * c,
        explain: `There are ${r} rows of ${c} squares. ${Array(r).fill(c).join(' + ')} = ${r * c}.`,
      };
    },
  },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// Build one question from a skill at a level.
export function makeQuestion(skill, level) {
  const q = skill.gen(level);
  q.skill = skill.id;
  q.skillName = skill.name;
  q.domain = skill.domain;
  q.level = level;
  if (q.input.type === 'choice') {
    const opt = q.input.options.find((o) => o.value === q.answer);
    q.answerLabel = opt ? opt.label : String(q.answer);
    // Kids this age can't read word answers yet, so read word choices aloud.
    const words = q.input.options.filter((o) => (o.say || !o.html) && /[a-z]{3,}/i.test(o.label));
    if (!q.quietChoices && words.length === q.input.options.length) q.speak += ` ${q.input.options.map((o) => o.label).join('. ')}.`;
  } else {
    q.answerLabel = String(q.answer);
  }
  return q;
}

// Pick a skill in a domain that fits the level, avoiding the ones used most recently.
export function makeQuestionFor(domain, level, recent = []) {
  let cands = SKILLS.filter((s) => s.domain === domain && s.levels[0] <= level && level <= s.levels[1]);
  if (!cands.length) {
    const inDomain = SKILLS.filter((s) => s.domain === domain);
    const dist = (s) => Math.min(Math.abs(s.levels[0] - level), Math.abs(s.levels[1] - level));
    const best = Math.min(...inDomain.map(dist));
    cands = inDomain.filter((s) => dist(s) === best);
    level = Math.max(cands[0].levels[0], Math.min(cands[0].levels[1], level));
  }
  const fresh = cands.filter((s) => !recent.slice(-4).includes(s.id));
  const skill = pick(fresh.length ? fresh : cands);
  const lv = Math.max(skill.levels[0], Math.min(skill.levels[1], level));
  return makeQuestion(skill, lv);
}

// ---------- scoring ----------

// A simple item-response model. A child at ability `theta` gets an item at
// `level` right about 70% of the time when theta === level, before guessing.
const A = 1.7;
function pCorrect(theta, r) {
  const p = 1 / (1 + Math.exp(-A * (theta - (r.level - 0.5))));
  return r.guess + (1 - r.guess) * p;
}

export function eap(responses, mean, sd) {
  let num = 0, den = 0;
  for (let i = 0; i <= 120; i++) {
    const t = i * 0.05;
    let w = Math.exp(-0.5 * ((t - mean) / sd) ** 2);
    for (const r of responses) {
      const p = pCorrect(t, r);
      w *= r.correct ? p : 1 - p;
    }
    num += w * t;
    den += w;
  }
  return den > 0 ? num / den : mean;
}

export function estimates(responses, start) {
  const overall = eap(responses, start, 1.2);
  const domains = {};
  for (const d of DOMAIN_KEYS) {
    const rs = responses.filter((r) => r.domain === d);
    domains[d] = rs.length ? eap(rs, overall, 0.9) : null;
  }
  return { overall, domains };
}

export function placement(theta) {
  return theta < 1.5 ? 1 : theta < 2.5 ? 2 : theta < 3.5 ? 3 : theta < 4.5 ? 4 : 5;
}

// Generates thousands of questions and checks each one is well formed and correct.
// Run: node tests/questions.test.mjs
import { SKILLS, DOMAIN_KEYS, makeQuestion, makeQuestionFor, estimates, placement } from '../js/questions.js';

const RUNS = 400;
let failures = 0, total = 0;
const fail = (skill, level, msg, q) => {
  failures++;
  if (failures <= 40) console.log(`FAIL ${skill} L${level}: ${msg}\n   prompt: ${q?.prompt}\n   answer: ${JSON.stringify(q?.answer)}\n   explain: ${q?.explain}`);
};

// Check every "a + b = c" style equation in a string is true math.
function checkEquations(text) {
  const bad = [];
  const re = /(\d+(?: [+−] \d+)+) = (\d+(?: [+−] \d+)*)/g;
  for (const m of text.matchAll(re)) {
    const ev = (s) => {
      const t = s.split(' ');
      let v = Number(t[0]);
      for (let i = 1; i < t.length; i += 2) v = t[i] === '+' ? v + Number(t[i + 1]) : v - Number(t[i + 1]);
      return v;
    };
    if (ev(m[1]) !== ev(m[2])) bad.push(m[0]);
  }
  return bad;
}

for (const skill of SKILLS) {
  for (let level = skill.levels[0]; level <= skill.levels[1]; level++) {
    for (let i = 0; i < RUNS; i++) {
      total++;
      let q;
      try {
        q = makeQuestion(skill, level);
      } catch (e) {
        fail(skill.id, level, `threw ${e.stack}`);
        continue;
      }
      const all = [q.prompt, q.speak, q.visual, q.explain].join(' ');
      if (/undefined|NaN|null|\[object/.test(all)) fail(skill.id, level, 'bad token in text', q);
      if (!q.prompt || !q.speak || !q.explain) fail(skill.id, level, 'missing text', q);
      if (!DOMAIN_KEYS.includes(q.domain)) fail(skill.id, level, 'bad domain', q);
      if (q.input.type === 'choice') {
        const vals = q.input.options.map((o) => o.value);
        const labels = q.input.options.map((o) => o.label);
        if (q.input.options.length < 2) fail(skill.id, level, 'too few options', q);
        if (new Set(vals).size !== vals.length) fail(skill.id, level, `duplicate option values ${vals}`, q);
        if (new Set(labels).size !== labels.length) fail(skill.id, level, `duplicate option labels ${labels}`, q);
        if (vals.filter((v) => v === q.answer).length !== 1) fail(skill.id, level, `answer not in options ${vals}`, q);
        if (q.input.options.some((o) => typeof o.value === 'number' && o.value < 0)) fail(skill.id, level, 'negative option', q);
        // Text options that are equations: only the answer should be a match for the story,
        // but every option should still be true math (so kids aren't tricked by bad arithmetic).
        for (const o of q.input.options) {
          const bad = checkEquations(o.label);
          if (bad.length) fail(skill.id, level, `false equation in option: ${bad}`, q);
        }
      } else if (q.input.type === 'number') {
        if (!Number.isInteger(q.answer) || q.answer < 0) fail(skill.id, level, 'answer not a whole number', q);
        if (String(q.answer).length > q.input.digits) fail(skill.id, level, `answer longer than keypad allows (${q.input.digits})`, q);
      } else fail(skill.id, level, 'unknown input type', q);
      const bad = checkEquations(q.explain);
      if (bad.length) fail(skill.id, level, `false equation in explanation: ${bad}`, q);
    }
  }
}

// Every domain needs questions at every level.
for (const d of DOMAIN_KEYS) {
  for (let level = 1; level <= 5; level++) {
    const has = SKILLS.some((s) => s.domain === d && s.levels[0] <= level && level <= s.levels[1]);
    if (!has) { failures++; console.log(`FAIL coverage: no ${d} skill at level ${level}`); }
    const q = makeQuestionFor(d, level, []);
    if (q.domain !== d) { failures++; console.log(`FAIL makeQuestionFor returned wrong domain for ${d}`); }
  }
}

// Scoring sanity: a child who gets everything right should place high, all wrong should place low.
const allRight = [], allWrong = [];
for (let i = 0; i < 20; i++) {
  const d = DOMAIN_KEYS[i % 4];
  allRight.push({ domain: d, level: 5, correct: true, guess: 0.25 });
  allWrong.push({ domain: d, level: 1, correct: false, guess: 0.25 });
}
const hi = estimates(allRight, 3), lo = estimates(allWrong, 3);
if (placement(hi.overall) !== 5) { failures++; console.log(`FAIL scoring: all right placed ${hi.overall}`); }
if (placement(lo.overall) !== 1) { failures++; console.log(`FAIL scoring: all wrong placed ${lo.overall}`); }

console.log(`\nChecked ${total} questions across ${SKILLS.length} skills. ${failures ? failures + ' failures' : 'All good.'}`);
process.exit(failures ? 1 : 0);

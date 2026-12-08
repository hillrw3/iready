import { DOMAINS, DOMAIN_KEYS, LEVEL_NAMES, LEVEL_SHORT, SKILL_BY_ID, makeQuestionFor, estimates, placement, shuffle, pick } from './questions.js';
import { mascot, esc } from './visuals.js';
import * as Speech from './speech.js';
import * as Sound from './sound.js';
import { loadData, saveData, resetData } from './storage.js';

const app = document.getElementById('app');
let data = loadData();
let session = null;
let wakeLock = null;

const PRAISE = ['Great job!', 'You got it!', 'Awesome!', 'Way to go!', 'Super!', 'Nice work!', 'You are a math star!'];

const $ = (sel) => app.querySelector(sel);
const $$ = (sel) => [...app.querySelectorAll(sel)];
const on = (sel, fn) => $$(sel).forEach((el) => el.addEventListener('click', fn));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const stripTags = (s) => s.replace(/<[^>]+>/g, '');

function applySettings() {
  Speech.configure({ rate: data.settings.rate, muted: data.settings.muted });
  Sound.configure({ enabled: data.settings.sounds });
}

function show(html, cls) {
  app.className = cls;
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

// Turn math symbols into words so the voice reads them well.
function speakable(text) {
  return text
    .replace(/ − /g, ' minus ')
    .replace(/ \+ /g, ' plus ')
    .replace(/ = /g, ' equals ')
    .replace(/ < /g, ' is less than ')
    .replace(/ > /g, ' is greater than ');
}

function say(text) {
  if (data.settings.autoRead) Speech.speak(speakable(text));
}

// One mute button for the voice. It looks pressed while the voice is off.
function muteBtn() {
  const m = data.settings.muted;
  return `<button class="icon-btn mute${m ? ' on' : ''}" id="mute" aria-pressed="${m}" aria-label="${m ? 'Turn the voice back on' : 'Mute the voice'}">🔇</button>`;
}

// Flips mute on every screen and remembers it. onUnmute runs once the voice is back.
function bindMute(onUnmute) {
  on('#mute', () => {
    const st = data.settings;
    st.muted = !st.muted;
    saveData(data);
    applySettings();
    const b = $('#mute');
    b.classList.toggle('on', st.muted);
    b.setAttribute('aria-pressed', String(st.muted));
    b.setAttribute('aria-label', st.muted ? 'Turn the voice back on' : 'Mute the voice');
    const sayBtn = $('#say');
    if (sayBtn) sayBtn.hidden = st.muted;
    if (!st.muted) onUnmute?.();
  });
}

async function keepAwake(onOff) {
  try {
    if (onOff && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    else if (!onOff && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {
    // Not supported everywhere. Fine to skip.
  }
}

// Where most kids are at this point in 1st grade (on this app's 1-5 scale).
function expectedLevel(date = new Date()) {
  const m = date.getMonth();
  if (m >= 7 && m <= 9) return 2;
  if (m >= 10 || m <= 1) return 3;
  return 4;
}

function startTheta() {
  const s = data.settings.startLevel;
  if (s !== 'auto') return Number(s);
  const last = data.tests[data.tests.length - 1];
  if (last && Date.now() - new Date(last.date).getTime() < 120 * 864e5) return clamp(last.overall.theta, 1, 5);
  return expectedLevel() - 0.3;
}

function practiceStartLevel(domain) {
  const last = data.tests[data.tests.length - 1];
  const t = last?.domains?.[domain]?.theta ?? last?.overall?.theta ?? startTheta();
  return clamp(Math.round(t - 0.3), 1, 5);
}

function roundRobin(n) {
  const plan = [];
  while (plan.length < n) {
    const block = shuffle(DOMAIN_KEYS);
    if (plan.length && block[0] === plan[plan.length - 1]) block.push(block.shift());
    plan.push(...block);
  }
  return plan.slice(0, n);
}

function newSession(mode, extra) {
  return { mode, index: 0, total: 10, responses: [], log: [], recent: [], seen: new Set(), stars: 0, startedAt: Date.now(), ...extra };
}

function fmtDate(d) {
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// ---------- Modal ----------

function modal({ title, body, buttons }) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h2>${title}</h2>${body ? `<p>${body}</p>` : ''}<div class="modal-btns">${buttons
    .map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`)
    .join('')}</div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelectorAll('button').forEach((btn) =>
    btn.addEventListener('click', () => {
      wrap.remove();
      buttons[Number(btn.dataset.i)].action?.();
    }),
  );
}

// ---------- Home ----------

function home() {
  Speech.stop();
  keepAwake(false);
  session = null;
  const name = data.settings.name.trim();
  show(
    `<div class="topline"><span class="star-count">⭐ ${data.stars}</span><div class="topline-end">${muteBtn()}<button class="link-btn" id="grownups">Grown-ups</button></div></div>
    <div class="hero">
      ${mascot('bounce')}
      <h1>${name ? `Hi, ${esc(name)}!` : 'Hi there!'}</h1>
      <p class="sub">What do you want to do today?</p>
    </div>
    <div class="menu">
      <button class="menu-card test" id="go-test"><span class="menu-icon">📝</span><span class="menu-title">Practice Test</span><span class="menu-sub">Just like the test at school</span></button>
      <button class="menu-card practice" id="go-practice"><span class="menu-icon">⭐</span><span class="menu-title">Practice</span><span class="menu-sub">Learn and earn stars</span></button>
    </div>`,
    'screen home',
  );
  on('#go-test', testIntro);
  on('#go-practice', practicePicker);
  on('#grownups', () => grownups());
  bindMute(() => Speech.speak('Voice on!'));
}

// ---------- Practice test ----------

function testIntro() {
  const n = data.settings.testLength;
  const text = `Let's take a practice test! There are ${n} questions. Some are easy and some are tricky. That's okay. Just do your best! Tap the speaker if you want to hear a question again.`;
  show(
    `<div class="topline"><button class="link-btn" id="back">‹ Back</button></div>
    <div class="talk">${mascot('bounce')}<div class="bubble">${text}</div></div>
    <div class="center"><button class="btn primary big" id="start">Start ➜</button></div>`,
    'screen intro',
  );
  say(text);
  on('#back', home);
  on('#start', startTest);
}

function startTest() {
  const n = data.settings.testLength;
  session = newSession('test', { total: n, plan: roundRobin(n), startTheta: startTheta() });
  keepAwake(true);
  nextQuestion();
}

function generate(domain, level) {
  let q;
  for (let i = 0; i < 8; i++) {
    q = makeQuestionFor(domain, level, session.recent);
    const sig = `${q.prompt}|${q.visual}|${q.answerLabel}`;
    if (!session.seen.has(sig)) {
      session.seen.add(sig);
      break;
    }
  }
  return q;
}

function nextQuestion() {
  const s = session;
  if (s.index >= s.total) return s.mode === 'test' ? finishTest() : finishPractice();
  if (s.mode === 'test' && !s.breakShown && s.total >= 16 && s.index === Math.floor(s.total / 2)) {
    s.breakShown = true;
    return brainBreak();
  }
  let domain, level;
  if (s.mode === 'test') {
    domain = s.plan[s.index];
    const est = estimates(s.responses, s.startTheta);
    const theta = est.domains[domain] ?? est.overall;
    level = clamp(Math.round(theta + 0.2 + (Math.random() - 0.5) * 0.6), 1, 5);
  } else {
    domain = s.domain === 'mix' ? s.plan[s.index] : s.domain;
    level = s.levels[domain];
  }
  s.current = generate(domain, level);
  s.recent.push(s.current.skill);
  s.selected = null;
  s.typed = '';
  s.attempts = 0;
  s.done = false;
  questionScreen();
}

function choicesHtml(input) {
  const pics = input.options.some((o) => o.html);
  const longText = !pics && input.options.some((o) => o.label.length > 5);
  const layout = input.layout || (pics ? 'grid' : 'row');
  return `<div class="choices ${layout} n${input.options.length}${longText ? ' long' : ''}${pics ? ' pics' : ''}" style="--n:${input.options.length}">${input.options
    .map((o, i) => `<button class="choice${o.html ? ' pic' : ''}" data-i="${i}" aria-label="${esc(o.label)}">${o.html || `<span class="choice-text">${esc(o.label)}</span>`}</button>`)
    .join('')}</div>`;
}

function keypadHtml(hasSlot) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return `<div class="pad-wrap">${hasSlot ? '' : '<div class="entry" id="entry" aria-live="polite"></div>'}<div class="keypad">${keys
    .map((k) => (k === '' ? '<span class="key blank"></span>' : `<button class="key${k === 'del' ? ' del' : ''}" data-k="${k}" aria-label="${k === 'del' ? 'Delete' : k}">${k === 'del' ? '⌫' : k}</button>`))
    .join('')}</div></div>`;
}

function questionScreen() {
  const s = session, q = s.current;
  const isNum = q.input.type === 'number';
  const hasSlot = q.visual.includes('data-slot');
  const pct = (s.index / s.total) * 100;
  show(
    `<header class="qbar">
      <button class="icon-btn" id="quit" aria-label="Stop">✕</button>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${s.total}" aria-valuenow="${s.index}">
        <div class="progress-fill" style="width:${pct}%"></div>
        <span class="progress-text">${s.index + 1} of ${s.total}</span>
      </div>
      ${muteBtn()}
      <button class="icon-btn speaker" id="say" aria-label="Hear the question"${data.settings.muted ? ' hidden' : ''}>🔊</button>
    </header>
    <section class="qcard${isNum ? ' split' : ''}${q.long ? ' long' : ''}">
      <h2 class="prompt" id="prompt">${q.prompt}</h2>
      <div class="qwork">
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
        <div class="answer">${isNum ? keypadHtml(hasSlot) : choicesHtml(q.input)}</div>
      </div>
      <div class="feedback" id="feedback" hidden></div>
    </section>
    <footer class="qfoot">
      ${s.mode === 'practice' ? `<span class="star-count">⭐ ${s.stars}</span>` : ''}
      <button class="btn primary big" id="next" disabled>${s.mode === 'test' ? 'Next ➜' : 'Check ✓'}</button>
    </footer>`,
    `screen question ${s.mode}`,
  );
  on('#quit', confirmQuit);
  on('#say', () => Speech.speak(q.speak));
  on('#prompt', () => Speech.speak(q.speak));
  bindMute(() => Speech.speak(q.speak));
  on('.choice', (e) => selectChoice(Number(e.currentTarget.dataset.i)));
  on('.key', (e) => pressKey(e.currentTarget.dataset.k));
  on('#next', submit);
  say(q.speak);
}

function selectChoice(i) {
  const s = session;
  if (s.done) return;
  s.selected = i;
  $$('.choice').forEach((b, k) => {
    b.classList.toggle('selected', k === i);
    b.classList.remove('wrong');
  });
  const o = s.current.input.options[i];
  const slot = $('[data-slot]');
  if (slot && !o.html) {
    slot.textContent = o.label;
    slot.classList.add('filled');
  }
  $('#next').disabled = false;
  Sound.play('tap');
}

function showTyped(v) {
  const el = $('[data-slot]') || $('#entry');
  if (!el) return;
  el.textContent = v;
  el.classList.toggle('filled', v !== '');
}

function pressKey(k) {
  const s = session;
  if (s.done) return;
  if (k === 'del') s.typed = s.typed.slice(0, -1);
  else if (s.typed.length < s.current.input.digits) s.typed = s.typed === '0' ? k : s.typed + k;
  showTyped(s.typed);
  $('#next').disabled = s.typed === '';
  Sound.play('tap');
}

function feedback(kind, html) {
  const el = $('#feedback');
  el.className = `feedback ${kind}`;
  el.innerHTML = html;
  el.hidden = false;
}

function record(q, givenLabel, correct) {
  const s = session;
  const guess = q.input.type === 'choice' ? 1 / q.input.options.length : 0;
  s.responses.push({ domain: q.domain, level: q.level, correct, guess });
  s.log.push({ skill: q.skill, domain: q.domain, level: q.level, prompt: stripTags(q.prompt), given: givenLabel, answer: q.answerLabel, correct, explain: q.explain });
  if (s.mode === 'practice') {
    // Two right in a row moves up a level. A miss moves down one.
    const d = q.domain;
    if (correct) {
      s.streak[d] = (s.streak[d] || 0) + 1;
      if (s.streak[d] >= 2) { s.levels[d] = clamp(s.levels[d] + 1, 1, 5); s.streak[d] = 0; }
    } else {
      s.levels[d] = clamp(s.levels[d] - 1, 1, 5);
      s.streak[d] = 0;
    }
  }
}

function submit() {
  const s = session, q = s.current;
  if (s.mode === 'practice' && s.done) {
    s.index++;
    return nextQuestion();
  }
  const isNum = q.input.type === 'number';
  if (isNum ? s.typed === '' : s.selected === null) return;
  const given = isNum ? Number(s.typed) : q.input.options[s.selected].value;
  const givenLabel = isNum ? s.typed : q.input.options[s.selected].label;
  const correct = given === q.answer;

  if (s.mode === 'test') {
    record(q, givenLabel, correct);
    s.index++;
    return nextQuestion();
  }

  s.attempts++;
  const btn = $('#next');
  const correctIdx = isNum ? -1 : q.input.options.findIndex((o) => o.value === q.answer);
  if (correct) {
    if (s.attempts === 1) record(q, givenLabel, true);
    s.done = true;
    s.stars++;
    if (isNum) $('[data-slot]') ? $('[data-slot]').classList.add('right') : $('#entry').classList.add('right');
    else $$('.choice')[correctIdx].classList.add('correct');
    const praise = pick(PRAISE);
    feedback('good', `<span class="fb-icon">⭐</span> ${praise}`);
    $('.qfoot .star-count').textContent = `⭐ ${s.stars}`;
    Sound.play('correct');
    say(praise);
    btn.textContent = 'Next ➜';
  } else if (s.attempts === 1) {
    record(q, givenLabel, false);
    feedback('try', '<span class="fb-icon">🤔</span> Not quite. Try again!');
    if (isNum) {
      const el = $('[data-slot]') || $('#entry');
      el.classList.add('shake');
      setTimeout(() => el.classList.remove('shake'), 500);
      s.typed = '';
      showTyped('');
    } else {
      $$('.choice')[s.selected].classList.add('wrong');
      $$('.choice')[s.selected].classList.remove('selected');
      s.selected = null;
      const slot = $('[data-slot]');
      if (slot) { slot.textContent = ''; slot.classList.remove('filled'); }
    }
    btn.disabled = true;
    Sound.play('wrong');
    say('Not quite. Try again!');
  } else {
    s.done = true;
    if (isNum) {
      s.typed = String(q.answer);
      showTyped(s.typed);
      ($('[data-slot]') || $('#entry')).classList.add('right');
    } else {
      $$('.choice')[s.selected].classList.add('wrong');
      $$('.choice')[correctIdx].classList.add('correct');
      const slot = $('[data-slot]');
      if (slot && !q.input.options[correctIdx].html) slot.textContent = q.answerLabel;
    }
    feedback('show', `<span class="fb-icon">💡</span> <span>The answer is <b>${esc(q.answerLabel)}</b>. ${esc(q.explain)}</span>`);
    Sound.play('wrong');
    say(`The answer is ${q.answerLabel}. ${q.explain}`);
    btn.textContent = 'Next ➜';
    btn.disabled = false;
  }
}

function brainBreak() {
  const text = "You're halfway done! Let's take a quick stretch. Reach up high to the sky. Now wiggle your fingers. Great! Ready for more?";
  show(
    `<div class="talk">${mascot('bounce')}<div class="bubble">You're halfway done! 🙌<br>Reach up high to the sky. Now wiggle your fingers.</div></div>
    <div class="center"><button class="btn primary big" id="go">Keep going ➜</button></div>`,
    'screen intro',
  );
  say(text);
  on('#go', nextQuestion);
}

function confirmQuit() {
  const s = session;
  Speech.stop();
  modal({
    title: 'Do you want to stop?',
    body: s.mode === 'test' ? "This test won't be saved." : 'Your stars so far will be saved.',
    buttons: [
      { label: 'Keep going', cls: 'primary' },
      {
        label: 'Stop',
        action: () => {
          if (s.mode === 'practice' && s.index > 0) savePractice();
          home();
        },
      },
    ],
  });
  say('Do you want to stop?');
}

function confetti() {
  const colors = ['#ff8a1f', '#ffd23f', '#2f80ed', '#22a55b', '#ec4899', '#8b5cf6'];
  let s = '<div class="confetti" aria-hidden="true">';
  for (let i = 0; i < 48; i++) {
    s += `<i style="left:${Math.random() * 100}%;background:${pick(colors)};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s;transform:rotate(${Math.floor(Math.random() * 360)}deg)"></i>`;
  }
  return s + '</div>';
}

function finishTest() {
  const s = session;
  const est = estimates(s.responses, s.startTheta);
  const r2 = (v) => Math.round(v * 100) / 100;
  const domains = {};
  for (const d of DOMAIN_KEYS) {
    const items = s.log.filter((l) => l.domain === d);
    domains[d] = est.domains[d] == null ? null : { theta: r2(est.domains[d]), correct: items.filter((l) => l.correct).length, total: items.length };
  }
  const result = {
    id: Date.now().toString(36),
    date: new Date().toISOString(),
    total: s.total,
    correct: s.log.filter((l) => l.correct).length,
    minutes: Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)),
    startTheta: r2(s.startTheta),
    overall: { theta: r2(est.overall) },
    domains,
    items: s.log,
  };
  data.tests.push(result);
  data.stars += 5;
  saveData(data);
  keepAwake(false);
  session = null;
  show(
    `${confetti()}
    <div class="talk">${mascot('bounce')}<div class="bubble">You did it! 🎉<br>You finished the practice test.</div></div>
    <div class="earned">+5 ⭐</div>
    <div class="center col"><button class="btn primary big" id="home">Home</button><button class="link-btn" id="results">Grown-ups: see the results</button></div>`,
    'screen done',
  );
  Sound.play('finish');
  say('You did it! You finished the practice test. You earned 5 stars!');
  on('#home', home);
  on('#results', () => grownups(result.id));
}

// ---------- Practice ----------

function practicePicker() {
  show(
    `<div class="topline"><button class="link-btn" id="back">‹ Back</button><span class="star-count">⭐ ${data.stars}</span></div>
    <h1 class="title">What do you want to practice?</h1>
    <div class="topics">
      ${DOMAIN_KEYS.map((d) => `<button class="topic ${d}" data-d="${d}"><span class="topic-icon">${DOMAINS[d].icon}</span><span class="topic-name">${DOMAINS[d].kid}</span></button>`).join('')}
      <button class="topic mix" data-d="mix"><span class="topic-icon">🎲</span><span class="topic-name">Mix it up</span></button>
    </div>`,
    'screen picker',
  );
  say('What do you want to practice? Numbers. Adding and subtracting. Measuring and graphs. Shapes. Or mix it up.');
  on('#back', home);
  on('.topic', (e) => startPractice(e.currentTarget.dataset.d));
}

function startPractice(domain) {
  const levels = {};
  for (const d of DOMAIN_KEYS) levels[d] = practiceStartLevel(d);
  session = newSession('practice', { total: 10, domain, levels, streak: {}, plan: roundRobin(10) });
  nextQuestion();
}

function savePractice() {
  const s = session;
  data.practice.push({
    id: Date.now().toString(36),
    date: new Date().toISOString(),
    domain: s.domain,
    total: s.log.length,
    firstTry: s.log.filter((l) => l.correct).length,
    stars: s.stars,
  });
  data.stars += s.stars;
  saveData(data);
}

function finishPractice() {
  const s = session;
  savePractice();
  session = null;
  const stars = Array.from({ length: s.stars }, (_, i) => `<span style="animation-delay:${(i * 0.12).toFixed(2)}s">⭐</span>`).join('');
  const msg = s.stars >= 8 ? 'Amazing practicing!' : s.stars >= 5 ? 'Great practicing!' : 'Good practicing! Keep it up!';
  show(
    `${s.stars >= 8 ? confetti() : ''}
    <div class="talk">${mascot('bounce')}<div class="bubble">${msg}<br>You earned ${s.stars} ${s.stars === 1 ? 'star' : 'stars'}!</div></div>
    <div class="star-row">${stars}</div>
    <div class="center col"><button class="btn primary big" id="more">Practice more</button><button class="btn" id="home">Home</button></div>`,
    'screen done',
  );
  Sound.play('finish');
  say(`${msg} You earned ${s.stars} ${s.stars === 1 ? 'star' : 'stars'}!`);
  on('#more', practicePicker);
  on('#home', home);
}

// ---------- Grown-ups ----------

function meter(theta, expected) {
  const pos = clamp((theta - 0.5) / 5, 0, 1) * 100;
  const here = placement(theta);
  return `<div class="meter" title="${LEVEL_NAMES[here]}">
    <div class="meter-track">${[1, 2, 3, 4, 5].map((l) => `<div class="seg${l === expected ? ' expected' : ''}${l === here ? ' here' : ''}"></div>`).join('')}<div class="meter-dot" style="left:${pos.toFixed(1)}%"></div></div>
    <div class="meter-labels">${[1, 2, 3, 4, 5].map((l) => `<span>${LEVEL_SHORT[l]}</span>`).join('')}</div>
  </div>`;
}

function reportHtml(t) {
  const d = new Date(t.date);
  const exp = expectedLevel(d);
  const lv = placement(t.overall.theta);
  const pct = Math.round((t.correct / t.total) * 100);
  const missedBy = {};
  for (const it of t.items.filter((x) => !x.correct)) {
    missedBy[it.skill] = missedBy[it.skill] || { name: SKILL_BY_ID[it.skill]?.name || it.skill, domain: it.domain, count: 0 };
    missedBy[it.skill].count++;
  }
  const missed = Object.values(missedBy).sort((a, b) => b.count - a.count).slice(0, 6);
  return `<section class="panel">
    <div class="panel-head"><h2>Practice test results</h2><span class="muted">${fmtDate(d)} · ${t.total} questions · about ${t.minutes} min</span></div>
    <div class="overall">
      <div class="overall-label"><span class="muted">Overall level</span><strong>${LEVEL_NAMES[lv]}</strong><span class="muted">${t.correct} of ${t.total} right (${pct}%)</span></div>
      ${meter(t.overall.theta, exp)}
    </div>
    <p class="muted small">The dashed box marks where most kids are at this point in 1st grade (${LEVEL_NAMES[exp]}).</p>
    <div class="domains">${DOMAIN_KEYS.map((k) => {
      const r = t.domains[k];
      if (!r) return '';
      return `<div class="drow"><div class="dname"><span class="dicon">${DOMAINS[k].icon}</span>${DOMAINS[k].name}</div><div class="dlevel"><strong>${LEVEL_NAMES[placement(r.theta)]}</strong><span class="muted">${r.correct} of ${r.total} right</span></div>${meter(r.theta, exp)}</div>`;
    }).join('')}</div>
    ${missed.length
      ? `<h3>Good things to practice next</h3><ul class="missed">${missed.map((m) => `<li><span class="dicon">${DOMAINS[m.domain].icon}</span>${esc(m.name)}<span class="muted"> · missed ${m.count}</span></li>`).join('')}</ul>`
      : '<p>Nothing missed on this test. Try a longer test or a higher starting level in Settings.</p>'}
    <details class="review"><summary>See every question (${t.items.length})</summary><ol class="qlist">${t.items
      .map((it) => `<li class="${it.correct ? 'ok' : 'miss'}"><span class="mark" aria-label="${it.correct ? 'right' : 'missed'}">${it.correct ? '✓' : '✗'}</span><div>
        <div class="qtext">${esc(it.prompt)}</div>
        <div class="muted small">${DOMAINS[it.domain].icon} ${esc(SKILL_BY_ID[it.skill]?.name || it.skill)} · ${LEVEL_NAMES[it.level]} level</div>
        <div class="small">Answered <b>${esc(it.given)}</b>${it.correct ? '' : ` · Right answer <b>${esc(it.answer)}</b>`}</div>
      </div></li>`)
      .join('')}</ol></details>
  </section>`;
}

function historyHtml(currentId) {
  if (!data.tests.length) return '';
  const rows = [...data.tests].reverse().map((t) => {
    const lv = placement(t.overall.theta);
    return `<tr data-id="${t.id}" class="${t.id === currentId ? 'current' : ''}"><td>${fmtDate(new Date(t.date))}</td><td>${t.correct} of ${t.total}</td><td>${LEVEL_NAMES[lv]}</td></tr>`;
  });
  return `<section class="panel"><h2>Test history</h2><p class="muted small">Tap a test to see its results.</p><table class="history"><thead><tr><th>Date</th><th>Right</th><th>Level</th></tr></thead><tbody>${rows.join('')}</tbody></table></section>`;
}

function practiceHtml() {
  if (!data.practice.length) return '';
  const weekAgo = Date.now() - 7 * 864e5;
  const thisWeek = data.practice.filter((p) => new Date(p.date).getTime() > weekAgo).length;
  const rows = [...data.practice].reverse().slice(0, 8).map((p) => {
    const topic = p.domain === 'mix' ? 'Mix it up' : DOMAINS[p.domain].name;
    return `<tr><td>${fmtDate(new Date(p.date))}</td><td>${topic}</td><td>${p.firstTry} of ${p.total}</td></tr>`;
  });
  return `<section class="panel"><h2>Practice</h2><p>${data.practice.length} practice ${data.practice.length === 1 ? 'round' : 'rounds'} so far, ${thisWeek} this week. ${data.stars} stars earned.</p>
    <table class="history"><thead><tr><th>Date</th><th>Topic</th><th>Right on first try</th></tr></thead><tbody>${rows.join('')}</tbody></table></section>`;
}

function settingsHtml() {
  const st = data.settings;
  const opt = (v, label, cur) => `<option value="${v}"${String(cur) === String(v) ? ' selected' : ''}>${label}</option>`;
  return `<section class="panel settings"><h2>Settings</h2>
    <label class="field"><span>Child's first name</span><input id="s-name" type="text" maxlength="20" value="${esc(st.name)}" autocomplete="off" autocapitalize="words" spellcheck="false"></label>
    <label class="field check"><input id="s-mute" type="checkbox"${st.muted ? ' checked' : ''}><span>Mute the voice</span></label>
    <label class="field check"><input id="s-read" type="checkbox"${st.autoRead ? ' checked' : ''}><span>Read each question out loud</span></label>
    <div class="field"><span>Voice speed</span><div class="inline"><select id="s-rate">${opt(0.75, 'Slow', st.rate)}${opt(0.9, 'Normal', st.rate)}${opt(1.05, 'Fast', st.rate)}</select><button class="btn small" id="s-voice">🔊 Test the voice</button></div></div>
    <label class="field check"><input id="s-sound" type="checkbox"${st.sounds ? ' checked' : ''}><span>Sound effects</span></label>
    <label class="field"><span>Practice test length</span><select id="s-length">${opt(12, 'Short (12 questions, about 10 minutes)', st.testLength)}${opt(20, 'Standard (20 questions, about 15 minutes)', st.testLength)}${opt(32, 'Long (32 questions, about 25 minutes)', st.testLength)}</select></label>
    <label class="field"><span>Where the test starts</span><select id="s-start">${opt('auto', 'Automatic (time of year and last test)', st.startLevel)}${[1, 2, 3, 4, 5].map((l) => opt(l, LEVEL_NAMES[l], st.startLevel)).join('')}</select></label>
    <button class="btn danger small" id="s-reset">Erase all results</button>
  </section>`;
}

function aboutHtml() {
  const standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
  return `<section class="panel about"><h2>How this works</h2><ul>
    <li>The practice test adapts as it goes. A right answer makes the next question in that area harder, and a miss makes it easier. School diagnostics work the same way.</li>
    <li>There's no right or wrong feedback during the test, so it feels like the real thing. Practice mode gives feedback, a second try, and an explanation.</li>
    <li>Questions cover the four areas 1st grade math reports on: Number &amp; Operations, Algebra &amp; Algebraic Thinking, Measurement &amp; Data, and Geometry. Some questions reach into Kindergarten and 2nd grade so the test can find the right level.</li>
    <li>Levels are an estimate from a short test on this app's own scale. They aren't your school's score.</li>
    <li>Everything stays on this device. Nothing is sent anywhere.</li>
  </ul>
  ${standalone ? '' : '<p class="install"><b>Install it:</b> open this page in Safari, tap the Share button, then tap <b>Add to Home Screen</b>. It works offline after that.</p>'}
  </section>`;
}

function grownups(testId) {
  Speech.stop();
  const tests = data.tests;
  const t = testId ? tests.find((x) => x.id === testId) : tests[tests.length - 1];
  show(
    `<div class="topline"><button class="link-btn" id="back">‹ Home</button></div>
    <div class="parent">
      <h1 class="ptitle">Grown-ups</h1>
      ${t ? reportHtml(t) : '<section class="panel"><h2>No tests yet</h2><p>Results show up here after the first practice test.</p></section>'}
      ${historyHtml(t?.id)}
      ${practiceHtml()}
      ${settingsHtml()}
      ${aboutHtml()}
    </div>`,
    'screen parent',
  );
  on('#back', home);
  $$('.history tr[data-id]').forEach((tr) => tr.addEventListener('click', () => grownups(tr.dataset.id)));

  const st = data.settings;
  const persist = () => { saveData(data); applySettings(); };
  $('#s-name').addEventListener('input', (e) => { st.name = e.target.value; persist(); });
  $('#s-mute').addEventListener('change', (e) => { st.muted = e.target.checked; persist(); });
  $('#s-read').addEventListener('change', (e) => { st.autoRead = e.target.checked; persist(); });
  $('#s-rate').addEventListener('change', (e) => { st.rate = Number(e.target.value); persist(); });
  $('#s-sound').addEventListener('change', (e) => { st.sounds = e.target.checked; persist(); });
  $('#s-length').addEventListener('change', (e) => { st.testLength = Number(e.target.value); persist(); });
  $('#s-start').addEventListener('change', (e) => { st.startLevel = e.target.value === 'auto' ? 'auto' : Number(e.target.value); persist(); });
  on('#s-voice', () => Speech.speak("Hi! I'm Pip. Let's do some math!"));
  on('#s-reset', () =>
    modal({
      title: 'Erase all results?',
      body: 'This deletes every test, practice round, and star on this device. Settings stay the same.',
      buttons: [
        { label: 'Cancel', cls: 'primary' },
        {
          label: 'Erase',
          cls: 'danger',
          action: () => {
            const settings = data.settings;
            data = resetData();
            data.settings = settings;
            saveData(data);
            grownups();
          },
        },
      ],
    }),
  );
}

// ---------- Start up ----------

document.addEventListener('gesturestart', (e) => e.preventDefault());
applySettings();
home();
// Offline support and persistent storage. Both can be blocked (private
// browsing, embedded frames), and the app works without them.
try {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  navigator.storage?.persist?.().catch(() => {});
} catch {
  // ignore
}

// Exposed for automated checks only.
window.__pip = { get session() { return session; }, get data() { return data; } };

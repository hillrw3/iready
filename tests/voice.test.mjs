// Checks the mute setting in the speech and storage modules, using a fake voice and fake storage.
// Run with: node tests/voice.test.mjs
import assert from 'node:assert/strict';

const spoken = [];
let cancels = 0;
globalThis.window = {
  speechSynthesis: {
    speak: (u) => spoken.push(u.text),
    cancel: () => { cancels++; },
    getVoices: () => [],
    addEventListener: () => {},
  },
};
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const Speech = await import('../js/speech.js');
const { loadData, saveData } = await import('../js/storage.js');

// The voice talks by default.
Speech.speak('one');
assert.deepEqual(spoken, ['one']);
assert.equal(Speech.isMuted(), false);

// Muting stops anything already talking and keeps later lines quiet.
const before = cancels;
Speech.configure({ muted: true });
assert.ok(cancels > before, 'muting should cancel speech that is already playing');
Speech.speak('two');
assert.deepEqual(spoken, ['one']);

// Changing the speed alone doesn't unmute.
Speech.configure({ rate: 1.05 });
Speech.speak('three');
assert.deepEqual(spoken, ['one']);

// Unmuting brings the voice back.
Speech.configure({ muted: false });
Speech.speak('four');
assert.deepEqual(spoken, ['one', 'four']);

// Saved data from before the mute setting existed loads with the voice on.
store.set('pipmath.v1', JSON.stringify({ settings: { name: 'Kid', autoRead: true, rate: 0.9 }, tests: [], practice: [], stars: 3 }));
let d = loadData();
assert.equal(d.settings.muted, false);
assert.equal(d.settings.name, 'Kid');
assert.equal(d.stars, 3);

// Mute is remembered after a save and reload.
d.settings.muted = true;
saveData(d);
d = loadData();
assert.equal(d.settings.muted, true);

// A fresh device starts with the voice on.
store.clear();
assert.equal(loadData().settings.muted, false);

console.log('Voice and mute checks passed.');

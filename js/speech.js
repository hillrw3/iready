// Read-aloud using the device's built-in voice (works offline on iPad and iPhone).

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voice = null;
let rate = 0.9;
let muted = false;

function chooseVoice() {
  if (!synth) return;
  const voices = synth.getVoices().filter((v) => /^en[-_]US/i.test(v.lang));
  const preferred = ['Samantha', 'Ava', 'Allison', 'Susan', 'Karen', 'Google US English'];
  voice = preferred.map((n) => voices.find((v) => v.name.includes(n))).find(Boolean) || voices.find((v) => v.localService) || voices[0] || null;
}

if (synth) {
  chooseVoice();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', chooseVoice);
}

export function configure(opts) {
  if (opts.rate) rate = opts.rate;
  if ('muted' in opts) {
    muted = !!opts.muted;
    if (muted) stop();
  }
}

export function speak(text) {
  if (!synth || !text || muted) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = 'en-US';
  u.rate = rate;
  u.pitch = 1.05;
  synth.speak(u);
}

export function stop() {
  if (synth) synth.cancel();
}

export const supported = !!synth;
export const isMuted = () => muted;

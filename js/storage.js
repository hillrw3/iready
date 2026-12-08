// Saves settings and results on this device only. Nothing leaves the iPad.

const KEY = 'pipmath.v1';

const DEFAULTS = {
  settings: {
    name: '',
    muted: false,
    autoRead: true,
    rate: 0.9,
    sounds: true,
    testLength: 20,
    startLevel: 'auto',
  },
  tests: [],
  practice: [],
  stars: 0,
};

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY);
    const d = raw ? JSON.parse(raw) : {};
    return {
      ...structuredClone(DEFAULTS),
      ...d,
      settings: { ...DEFAULTS.settings, ...(d.settings || {}) },
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export function saveData(data) {
  data.tests = data.tests.slice(-100);
  data.practice = data.practice.slice(-200);
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage can be unavailable in private browsing. The app still works for this session.
  }
}

export function resetData() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return structuredClone(DEFAULTS);
}

const SDR_SPAN = 58; // % of the ramp that is standard range, matches popup.css

const STEPS = [
  { key: "max", allowed: 0,    css: "dynamic-range-limit: standard;" },
  { key: "mid", allowed: 0.25, css: "dynamic-range-limit: constrained;" },
  { key: "low", allowed: 0.5,  css: "dynamic-range-limit: dynamic-range-limit-mix(standard 50%, no-limit 50%);" },
  { key: "off", allowed: 1,    css: "dynamic-range-limit: no-limit;" }
];

const levelInput = document.getElementById("level");
const peekInput = document.getElementById("peek");
const readout = document.getElementById("readout");
const marker = document.getElementById("marker");
const clip = document.getElementById("clip");

function render(index) {
  const step = STEPS[index];
  readout.textContent = step.css;
  marker.style.left = `${SDR_SPAN + (100 - SDR_SPAN) * step.allowed}%`;
  clip.style.width = `${(1 - step.allowed) * 100}%`;
}

chrome.storage.sync.get({ level: "max", peek: false }, (stored) => {
  const index = Math.max(0, STEPS.findIndex((s) => s.key === stored.level));
  levelInput.value = String(index);
  peekInput.checked = Boolean(stored.peek);
  render(index);
});

levelInput.addEventListener("input", () => {
  const index = Number(levelInput.value);
  render(index);
  chrome.storage.sync.set({ level: STEPS[index].key });
});

peekInput.addEventListener("change", () => {
  chrome.storage.sync.set({ peek: peekInput.checked });
});

if (!CSS.supports("dynamic-range-limit", "standard")) {
  document.getElementById("unsupported").hidden = false;
}

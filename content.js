/* Glowless content script.
 *
 * All the actual work happens in clamp.css. This just mirrors the user's saved
 * settings onto attributes on <html> so the stylesheet can key off them.
 * Runs at document_start; clamp.css already applies the safe default before
 * storage resolves, so there's no window where a logo can flash bright.
 */

const DEFAULTS = { level: "max", peek: false };
const LEVELS = new Set(["max", "mid", "low", "off"]);

function apply({ level, peek }) {
  const root = document.documentElement;
  if (!root) return;
  root.setAttribute("data-glowless", LEVELS.has(level) ? level : DEFAULTS.level);
  root.setAttribute("data-glowless-peek", peek ? "on" : "off");
}

chrome.storage.sync.get(DEFAULTS, (stored) => {
  if (chrome.runtime.lastError) {
    apply(DEFAULTS);
    return;
  }
  apply(stored);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "sync") return;
  chrome.storage.sync.get(DEFAULTS, (stored) => apply(stored));
});

/* LinkedIn is a single-page app, but dynamic-range-limit inherits from :root,
 * so newly-injected images pick it up automatically. Nothing to observe. */

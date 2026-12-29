// Browser-only preferences shared by the outpost and Gravi page.
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Selection still works without storage. */ } };
const listeners = new Set();
const media = matchMedia('(prefers-reduced-motion: reduce)');
let theme = read('gravi-theme') || 'moonstone';
let paused = media.matches || read('gravi-motion') === 'paused';
export const preferences = () => ({ theme, paused });
const notify = () => {
  document.documentElement.classList.toggle('motion-paused', paused);
  listeners.forEach(listener => listener(preferences()));
};
document.documentElement.classList.toggle('motion-paused', paused);
export function subscribePreferences(listener) { listeners.add(listener); return () => listeners.delete(listener); }
export function selectTheme(name, themes) {
  if (!Object.hasOwn(themes, name)) return false;
  theme = name; write('gravi-theme', name); notify(); return true;
}
export function validateTheme(themes) {
  if (!Object.hasOwn(themes, theme)) theme = Object.hasOwn(themes, 'moonstone') ? 'moonstone' : 'classic';
  return theme;
}
export function setMotionPaused(value, persist = true) {
  paused = Boolean(value);
  if (persist) write('gravi-motion', paused ? 'paused' : 'playing');
  notify();
}
export function refreshPreferences() {
  theme = read('gravi-theme') || 'moonstone';
  paused = media.matches || read('gravi-motion') === 'paused';
  notify();
}
media.addEventListener('change', event => setMotionPaused(event.matches || read('gravi-motion') === 'paused', false));
window.addEventListener('storage', event => {
  if (event.key === 'gravi-theme') { theme = read('gravi-theme') || 'moonstone'; notify(); }
  if (event.key === 'gravi-motion') setMotionPaused(media.matches || read('gravi-motion') === 'paused', false);
});

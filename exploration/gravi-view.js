// One generated source for all website depictions; no pixel/hex values here.
import { preferences, subscribePreferences, validateTheme } from './preferences.js';
let request;
export function loadGravi() {
  request ??= fetch(new URL('../assets/gravi/maps.json', import.meta.url)).then(async response => {
    if (!response.ok) throw new Error('Gravi data unavailable');
    const data = await response.json();
    validateTheme(data.themes);
    return data;
  });
  return request;
}
export function applyGraviTheme(data) {
  const theme = validateTheme(data.themes);
  const colors = data.themes[theme];
  const root = document.documentElement;
  for (const [variable, role] of Object.entries({ ground: 'G', body: 'B', eyes: 'E', accent: 'L' })) {
    root.style.setProperty(`--gravi-${variable}`, colors[role]);
  }
  root.style.setProperty('--lavender', colors.L);
  root.style.setProperty('--gravi-ink', theme === 'classic' ? colors.B : 'var(--text)');
  root.dataset.graviPalette = theme;
  return theme;
}
export const representativePath = (theme, action, extension = 'png') => `assets/gravi/actions/${theme}/${action}.${extension}`;
export function paintFrame(canvas, rows, colors) {
  const context = canvas.getContext('2d');
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, 40, 24);
  for (let y = 0; y < 24; y++) for (let x = 0; x < 40; x++) {
    context.fillStyle = colors[rows[y][x] === '.' ? 'G' : rows[y][x]];
    context.fillRect(x, y, 1, 1);
  }
}
export function createGraviView(canvas, data, initial = 'idle') {
  let action = initial, index = data.actions[initial].representative;
  let timer, visible = true, disposed = false;
  const stop = () => { clearTimeout(timer); timer = undefined; };
  const draw = () => {
    const theme = validateTheme(data.themes);
    paintFrame(canvas, data.actions[action].frames[index].rows, data.themes[theme]);
    Object.assign(canvas.dataset, { action, frame: String(index), theme, paused: String(preferences().paused) });
    canvas.setAttribute('aria-label', `Gravi ${action}`);
  };
  const schedule = () => {
    stop();
    if (disposed || document.hidden || !visible || preferences().paused) return;
    timer = setTimeout(() => { index = (index + 1) % data.actions[action].frames.length; draw(); schedule(); }, data.actions[action].frames[index].duration_ms);
  };
  const refresh = () => {
    if (preferences().paused) index = data.actions[action].representative;
    draw(); schedule();
  };
  const unsubscribe = subscribePreferences(refresh);
  const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  canvas.hidden = false;
  refresh();
  return {
    setAction(next) {
      if (!Object.hasOwn(data.actions, next)) return;
      if (next !== action) { action = next; index = data.actions[action].representative; }
      draw(); schedule();
    },
    pause() { stop(); },
    refresh,
    dispose() { disposed = true; stop(); observer.disconnect(); unsubscribe(); document.removeEventListener('visibilitychange', refresh); },
  };
}

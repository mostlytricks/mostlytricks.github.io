import { preferences, refreshPreferences, selectTheme, setMotionPaused, subscribePreferences } from './preferences.js';
import { applyGraviTheme, createGraviView, loadGravi, representativePath } from './gravi-view.js';
const REST_MS = 30_000;
const labels = { idle: 'Ready for the next idea.', curious: 'Your choice. I’m listening.', delight: 'That worked. A tiny celebration!', rest: 'Taking a little rest.' };

export async function initGraviCompanion() {
  let data;
  try { data = await loadGravi(); } catch {
    document.querySelectorAll('[data-gravi-theme], [data-gravi-motion]').forEach(control => control.disabled = true);
    document.querySelectorAll('[data-gravi-status]').forEach(node => node.textContent = 'Gravi is resting. The outpost is ready.');
    return;
  }
  const SUCCESS_MS = data.actions.delight.frames.reduce((sum, frame) => sum + frame.duration_ms, 0);
  const views = [...document.querySelectorAll('[data-gravi-companion]')].map(canvas => createGraviView(canvas, data));
  let idleTimer, successTimer, celebrating = false, waiting = false, disposed = false;
  const setMood = mood => {
    views.forEach(view => view.setAction(mood));
    document.querySelectorAll('[data-gravi-status]').forEach(node => { node.dataset.mood = mood; node.textContent = labels[mood]; });
  };
  const restLater = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (!waiting && !celebrating) setMood('rest'); }, REST_MS); };
  const active = () => {
    if (disposed || document.hidden) return;
    restLater();
    if (!celebrating) setMood(waiting ? 'curious' : 'idle');
  };
  const success = () => {
    if (disposed || document.hidden) return;
    waiting = false; celebrating = true; clearTimeout(successTimer);
    setMood('delight'); restLater();
    successTimer = setTimeout(() => { celebrating = false; setMood(waiting ? 'curious' : 'idle'); }, SUCCESS_MS);
  };
  const apply = () => {
    const theme = applyGraviTheme(data);
    document.querySelectorAll('[data-gravi-theme]').forEach(select => {
      select.replaceChildren(...Object.keys(data.themes).map(name => { const option = document.createElement('option'); option.value = name; option.textContent = name[0].toUpperCase() + name.slice(1); return option; }));
      select.value = theme; select.disabled = false;
    });
    document.querySelectorAll('[data-gravi-fallback]').forEach(img => { img.src = representativePath(theme, 'idle'); img.hidden = true; });
    document.querySelectorAll('[data-gravi-motion]').forEach(button => {
      button.disabled = false; button.setAttribute('aria-pressed', String(preferences().paused));
      button.textContent = preferences().paused ? 'Resume motion' : 'Pause motion';
    });
  };
  document.querySelectorAll('[data-gravi-theme]').forEach(select => select.addEventListener('change', () => { if (selectTheme(select.value, data.themes)) success(); }));
  document.querySelectorAll('[data-gravi-motion]').forEach(button => button.addEventListener('click', () => setMotionPaused(!preferences().paused)));
  const focus = event => { if (event.target.matches('[data-gravi-theme]')) { waiting = true; setMood('curious'); restLater(); } };
  const blur = event => { if (event.target.matches('[data-gravi-theme]')) { waiting = false; if (!celebrating) setMood('idle'); restLater(); } };
  const visibility = () => {
    clearTimeout(idleTimer); clearTimeout(successTimer); celebrating = false; waiting = false;
    if (document.hidden) setMood('rest'); else active();
  };
  const unsubscribe = subscribePreferences(apply);
  for (const type of ['pointerdown', 'keydown', 'scroll']) document.addEventListener(type, active, { passive: true });
  document.addEventListener('focusin', focus);
  document.addEventListener('focusout', blur);
  document.addEventListener('visibilitychange', visibility);
  document.addEventListener('gravi:success', success);
  window.addEventListener('pageshow', event => {
    if (event.persisted && !disposed) { refreshPreferences(); active(); views.forEach(view => view.refresh()); }
  });
  window.addEventListener('pagehide', event => {
    if (event.persisted) { clearTimeout(idleTimer); clearTimeout(successTimer); celebrating = false; waiting = false; views.forEach(view => view.pause()); return; }
    disposed = true; clearTimeout(idleTimer); clearTimeout(successTimer); unsubscribe(); views.forEach(view => view.dispose());
    for (const type of ['pointerdown', 'keydown', 'scroll']) document.removeEventListener(type, active);
    document.removeEventListener('focusin', focus); document.removeEventListener('focusout', blur);
    document.removeEventListener('visibilitychange', visibility); document.removeEventListener('gravi:success', success);
  });
  apply(); active();
}

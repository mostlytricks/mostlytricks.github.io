// exploration: still design references, never a simulated live AI status.
import { initGraviCompanion } from './gravi-companion.js';
import { applyGraviTheme, loadGravi, representativePath } from './gravi-view.js';
import { preferences, subscribePreferences } from './preferences.js';
initGraviCompanion();
const $ = selector => document.querySelector(selector);
let state = 'idle';
let source;

function select(group, value) {
  document.querySelectorAll(`[data-${group}]`).forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset[group] === value));
  });
}

function visibleRows(rows) {
  const first = rows.findIndex(row => /[^.]/.test(row));
  let last = rows.length - 1;
  while (!/[^.]/.test(rows[last])) last--;
  return rows.slice(first, last + 1);
}

function resizePixel() {
  const scale = Math.max(1, Math.min(Number($('#pixel-scale').value), Math.floor(($('#pixel-stage').clientWidth - 24) / 40)));
  $('#pixel-preview').width = scale * 40;
  $('#pixel-preview').height = scale * 24;
  $('#pixel-image-wrap').style.setProperty('--pixel-step', `${scale}px`);
  $('#pixel-size').textContent = `${scale * 40} × ${scale * 24} / ${scale}×`;
}

function update() {
  const theme = applyGraviTheme(source);
  const action = source.actions[state];
  select('state', state);
  $('#state-note').textContent = action.meaning;
  $('#pixel-preview').src = representativePath(theme, state);
  $('#pixel-preview').alt = `${state} design reference for Gravi`;
  for (const extension of ['png', 'svg']) {
    $(`#download-${extension}`).href = representativePath(theme, state, extension);
    $(`#download-${extension}`).download = `gravi-${theme}-${state}.${extension}`;
  }
  $('#terminal-status').textContent = `REFERENCE / ${state.toUpperCase()} / ${theme.toUpperCase()}`;
  $('#gravi-command').value = `python3 -B statusline/gravi.py --state ${state} --theme ${theme} --color always`;
  $('#copy-status').textContent = '40 columns. Same pixels. A smaller orbit.';
  const preview = $('#terminal-preview');
  preview.replaceChildren();
  let rows = visibleRows(source.actions[state].frames[source.actions[state].representative].rows);
  {
    if (rows.length % 2) rows.push('.'.repeat(40));
    const color = symbol => source.themes[preferences().theme][symbol === '.' ? 'G' : symbol];
    for (let y = 0; y < rows.length; y += 2) {
      const line = document.createElement('span');
      line.className = 'block-row';
      for (let x = 0; x < 40; x++) {
        const pixel = document.createElement('span');
        pixel.className = 'block-pixel';
        pixel.textContent = '▀';
        pixel.style.color = color(rows[y][x]);
        pixel.style.backgroundColor = color(rows[y + 1][x]);
        line.append(pixel);
      }
      preview.append(line);
    }
  }
  resizePixel();
}

async function init() {
  try {
    source = await loadGravi();
    document.querySelectorAll('[data-state]').forEach(button => button.addEventListener('click', () => { state = button.dataset.state; update(); }));
    document.querySelectorAll('[data-ground]').forEach(button => button.addEventListener('click', () => {
      $('#pixel-stage').dataset.ground = button.dataset.ground;
      select('ground', button.dataset.ground);
    }));
    $('#pixel-scale').addEventListener('change', resizePixel);
    $('#grid-toggle').addEventListener('click', () => {
      const show = $('#grid-toggle').getAttribute('aria-pressed') !== 'true';
      $('#grid-toggle').setAttribute('aria-pressed', String(show));
      $('#grid-toggle').textContent = show ? 'Hide grid' : 'Show grid';
      $('#pixel-stage').classList.toggle('show-grid', show);
    });
    $('#copy-command').addEventListener('click', async () => {
      const command = $('#gravi-command').value;
      try {
        await navigator.clipboard.writeText(command);
        $('#copy-status').textContent = 'Command copied. See you in the terminal.';
        document.dispatchEvent(new CustomEvent('gravi:success'));
      } catch {
        $('#gravi-command').focus();
        $('#gravi-command').select();
        $('#copy-status').textContent = 'Select and copy the command above.';
      }
    });
    const observer = new ResizeObserver(resizePixel);
    observer.observe($('#pixel-stage'));
    const unsubscribe = subscribePreferences(update);
    window.addEventListener('pagehide', event => { if (!event.persisted) { observer.disconnect(); unsubscribe(); } });
    update();
  } catch {
    $('#terminal-preview').textContent = 'Gravi could not load. Please reload to try again.';
    $('#gravi-load-status').hidden = false;
    $('#gravi-load-status').textContent = 'Reference data could not load. The Moonstone idle downloads still work.';
    document.querySelectorAll('[data-state], [data-ground], #pixel-scale, #grid-toggle, #copy-command').forEach(control => control.disabled = true);
  }
}

init();

// exploration/shell.js — the panel shell: one dialog, four kinds of route.
//
// Everything a visitor can open (a station, a project, a field note, a specimen) opens in
// the same native <dialog>. This file owns that dialog and the ways in and out:
//   routes      #station/<id>   #project/<id>   #note/<id>   #experiment/<id>
//   history     opening a panel adds a history entry; Back and Forward reopen or close it
//   focus       the panel's title takes focus on open; focus returns to the opener on close
//   page title  follows the open panel
// The scene's stations are one way in, and they are ordinary buttons. The
// header and the project cards open the same operator and project
// panels without the scene.
//
// The shell does not know what a panel says. Publishing fills it: the shell
// hands over the two slots (`panel`) and calls the cleanup a specimen returns.
//
// Domain: exploration. Rules: .gravity/exploration/SPEC.md.

import { stationContent, showStation } from '../publishing/stations.js';
import { articles, showArticle } from '../publishing/notes.js';
import { projects, showProject } from '../publishing/projects.js';
import { demoInfo, showDemo, startDemo } from '../publishing/specimens.js';
import { preferences } from './preferences.js';

const dialog = document.querySelector('#station-dialog');

/** The two parts of the dialog that publishing fills: the small label on top, and the body. */
const panel = {
  kicker: document.querySelector('#dialog-kicker'),
  content: document.querySelector('#dialog-content'),
};

let cleanupDemo = () => {};     // stops the running specimen; does nothing when none runs
let pageAnchor = '';            // the section anchor (#projects) the visitor was at before a panel opened
let previouslyFocused = null;   // the control that opened the panel, to return focus to

/**
 * Read the address bar. Returns the route it names, or null when the hash is a
 * section anchor, empty, or names something that does not exist.
 *
 * @returns {{kind: 'station'|'project'|'note'|'experiment', id: string} | null}
 */
function routeFromHash() {
  const hash = location.hash.slice(1);
  const [kind, id] = hash.split('/');
  if (kind === 'station' && stationContent[id]) return { kind, id };
  if (kind === 'project' && projects[id]) return { kind, id };
  if (kind === 'note' && articles[id]) return { kind, id };
  if (kind === 'experiment' && demoInfo[id]) return { kind, id };
  return null;
}

/**
 * Open a panel, or replace the one that is open.
 *
 * @param {'station'|'project'|'note'|'experiment'} kind
 * @param {string} id
 * @param {boolean} [push]  add a history entry. False when the address bar already names this route (a deep link, Back, Forward).
 */
function openRoute(kind, id, push = true) {
  // Stop the specimen that is running before its canvas is thrown away.
  cleanupDemo();
  cleanupDemo = () => {};
  if (!dialog.open) {
    // Remember where the visitor was, so closing can put them back.
    pageAnchor = routeFromHash() ? '' : location.hash;
    previouslyFocused = document.activeElement;
  }
  if (kind === 'station') showStation(panel, id);
  else if (kind === 'project') showProject(panel, id);
  else if (kind === 'note') showArticle(panel, id);
  else showDemo(panel, id);
  if (push) history.pushState(null, '', `#${kind}/${id}`);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  // Every panel supplies #dialog-title. Focus it, so a screen reader starts at the top of the new panel.
  const title = panel.content.querySelector('#dialog-title');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  document.title = `${title.textContent} — Waystation`;
  // A specimen starts only now, when its canvas is on screen and has a size.
  if (kind === 'experiment') cleanupDemo = startDemo(panel, id, { startPaused: preferences().paused });
}

function closePanel() {
  if (dialog.open) dialog.close();
}

/** Wire the dialog, the buttons that open panels, and the browser's history. Call once, at start-up. */
export function initShell() {
  // Every way of closing ends here: the × button, Escape, the backdrop, Back.
  dialog.addEventListener('close', () => {
    cleanupDemo();
    cleanupDemo = () => {};
    // If the address still names a panel, put the earlier section anchor back without adding a history entry.
    if (routeFromHash()) history.replaceState(null, '', location.pathname + location.search + pageAnchor);
    document.title = 'Waystation — a personal research outpost';
    if (previouslyFocused?.isConnected) previouslyFocused.focus({ preventScroll: true });
  });

  // One listener for every opener on the page, including the buttons publishing
  // writes into a panel: `data-open` is a station, `data-project` a project, `data-demo` a specimen, `data-article` a note.
  document.addEventListener('click', event => {
    const station = event.target.closest('[data-open]');
    const project = event.target.closest('[data-project]');
    const demo = event.target.closest('[data-demo]');
    const article = event.target.closest('[data-article]');
    if (station) openRoute('station', station.dataset.open);
    else if (project) openRoute('project', project.dataset.project);
    else if (demo) openRoute('experiment', demo.dataset.demo);
    else if (article) openRoute('note', article.dataset.article);
  });

  document.querySelector('#dialog-close').addEventListener('click', closePanel);

  // A click on the backdrop reports the dialog itself as its target. Close only when the click fell outside the dialog's box.
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePanel();
    }
  });

  // Back and Forward: show what the address bar now names, or close.
  window.addEventListener('popstate', () => {
    const route = routeFromHash();
    route ? openRoute(route.kind, route.id, false) : closePanel();
  });

  // A hash typed or followed by hand. A section anchor leaves an open panel alone.
  window.addEventListener('hashchange', () => {
    const route = routeFromHash();
    if (route) openRoute(route.kind, route.id, false);
  });
}

/** Open the panel the address bar names, if it names one. This is what makes a deep link and a reload work. */
export function openInitialRoute() {
  const initial = routeFromHash();
  if (initial) openRoute(initial.kind, initial.id, false);
}

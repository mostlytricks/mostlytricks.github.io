// publishing/projects.js — the owner's projects and the panel each one opens.
//
// A project opens from any button that carries `data-project="<key>"` (its card
// in index.html, and the hangar station's list in stations.js), and has the
// route `#project/<key>`. The key is the property name in `projects`.
//
// Domain: publishing. Rules: .gravity/publishing/SPEC.md.
//   - This is REAL work. Every sentence comes from the project's own documents
//     and was read by the owner before it went public.
//   - `body`, `figure` and `foot` are trusted, hand-authored HTML.
//   - A project that visitors cannot open says so in `foot`.
//   - To add one: a record here, a card in index.html, a row in the hangar.

export const projects = {
  drift: {
    title: 'Drift',
    kicker: '02 / WEATHER EXPLORER',
    lede: 'Turn the globe, pick a place, and read its next few hours.',
    figure: '<img src="assets/projects/drift.jpg" width="1200" height="760" alt="Drift: a globe turned to Asia and the western Pacific, with upper-level wind drawn as short coloured streaks and a timeline below.">',
    body: [
      '<p>A 3D globe for exploring wind, sea temperature and past storms, with an hourly forecast for any place you pick.</p>',
      '<p>Every reading says where it came from and when. If data is missing, Drift says so.</p>',
    ].join(''),
    foot: 'Drift is a personal tool and not open to visitors. The picture shows a saved forecast from 24 December 2026. Wind: NOAA GFS via <a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a>, <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. Earth image: three.js examples.',
  },
  gravity: {
    title: 'gravity',
    kicker: '02 / PROTOCOL',
    lede: 'Keeps a codebase coherent while AI agents change it.',
    figure: '<img class="project-mark" src="assets/projects/gravity-mark.svg" width="256" height="256" alt="gravity’s mark: a solid centre with a band winding round it, reading as a G.">',
    body: [
      '<p>Code shows how a system works, but not what it is for.</p>',
      '<p>gravity keeps that purpose beside the code, along with the rules that must hold, so the next person or agent knows what they are changing.</p>',
    ].join(''),
    foot: 'gravity is in private development.',
  },
  gravi: {
    title: 'Gravi',
    kicker: '02 / PIXEL MASCOT',
    lede: 'Two eyes, one orbit, and hands that speak code.',
    figure: '<img class="project-mark project-pixels" src="assets/gravi/actions/moonstone/idle.svg" width="320" height="192" alt="Gravi: a pale floating body with two dark eyes, a lavender orbit and angle-bracket hands.">',
    body: [
      '<p>The small character who lives on this site. Gravi is drawn pixel by pixel on a 40×24 grid, comes in five palettes, and rests when things go quiet.</p>',
      '<p><a class="project-link" href="gravi.html">Meet Gravi <span aria-hidden="true">↗</span></a></p>',
    ].join(''),
    foot: '',
  },
};

/**
 * Fill the panel with one project.
 *
 * @param {{kicker: HTMLElement, content: HTMLElement}} panel
 *   the dialog's two slots; the shell owns them and passes them in
 * @param {string} id
 *   a key of `projects`; an unknown key leaves the panel as it was
 */
export function showProject(panel, id) {
  const project = projects[id];
  if (!project) return;
  panel.kicker.textContent = project.kicker;
  panel.content.innerHTML = [
    // `data-open` makes this an ordinary station button: the shell routes it.
    '<button class="back-button" data-open="hangar">‹ Back to the hangar</button>',
    `<h2 id="dialog-title">${project.title}</h2>`,
    `<p class="dialog-lede">${project.lede}</p>`,
    `<div class="project-figure">${project.figure}</div>`,
    `<div class="project-story">${project.body}</div>`,
    project.foot ? `<p class="project-foot">${project.foot}</p>` : '',
  ].join('');
}

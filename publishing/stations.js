// publishing/stations.js — what the four stations say.
//
// A station is one of the four places in the outpost scene: the observation
// deck, the experiment hangar, the field-note archive and the relay. This file
// holds the panel each one opens. A station opens from any button that carries
// `data-open="<key>"` (the scene, the header and the operator strip in
// index.html), and has the route `#station/<key>`. The key is the property name
// in `stationContent`.
//
// Domain: publishing. Rules: .gravity/publishing/SPEC.md.
//   - The copy is SAMPLE content. The operator, archive and relay panels say so
//     in a `.demo-note`; the hangar only lists the specimens, and each specimen
//     panel carries its own note.
//   - `html` is trusted, hand-authored HTML. Never put untrusted text into it.
//   - Every panel supplies `#dialog-title`. The shell focuses that heading and
//     reads the page title from it.
//   - The hangar and archive lists are written by hand. Keep them in step with
//     specimens.js, notes.js and the two catalog sections of index.html: no
//     check compares them.
//   - Each `html` is one string, written as short pieces joined with nothing
//     between them, so no stray whitespace reaches the page.

export const stationContent = {
  // 01 — the observation deck: who the operator is. Sample copy.
  operator: {
    kicker: '01 / OBSERVATION DECK',
    html: [
      `<h2 id="dialog-title">Hello from the outpost.</h2>`,
      `<div class="operator-bio">`,
      `<p>I like the space between <em>“what if?”</em> and <em>“it works.”</em></p>`,
      `<p>This is where I keep the tools I build, the experiments I run, and the ideas I want to understand a little better.</p>`,
      `<p>Take a look around. There’s usually something unfinished on the desk.</p>`,
      `</div>`,
      `<div class="operator-facts">`,
      `<div><small>BUILDING</small>`,
      `<p>Tools that make complex things approachable.</p>`,
      `</div>`,
      `<div><small>EXPLORING</small>`,
      `<p>Systems, simulations, and interfaces.</p>`,
      `</div>`,
      `<div><small>WRITING</small>`,
      `<p>What I tried. What broke. What I learned.</p>`,
      `</div>`,
      `</div>`,
      `<p class="demo-note">Operator profile: sample copy for this first expedition.</p>`,
    ].join(''),
  },
  // 02 — the experiment hangar: the list of specimens. Each row opens one (`data-demo`).
  hangar: {
    kicker: '02 / EXPERIMENT HANGAR',
    html: [
      `<h2 id="dialog-title">A few things worth trying.</h2>`,
      `<p class="dialog-lede">Small, self-contained experiments. Each one starts with a question.</p>`,
      `<div class="dialog-list">`,
      `<button class="dialog-item" data-demo="orbit"><span><strong>Orbital Sandbox</strong><small>What can one simple force create?</small></span><span>EX–001 +</span></button>`,
      `<button class="dialog-item" data-demo="signal"><span><strong>Signal Garden</strong><small>Where does the noise end and the pattern begin?</small></span><span>EX–002 +</span></button>`,
      `<button class="dialog-item" data-demo="atlas"><span><strong>Trace Atlas</strong><small>What happens when an idea becomes a map?</small></span><span>EX–003 +</span></button>`,
      `</div>`,
    ].join(''),
  },
  // 03 — the field-note archive: the list of notes. Each row opens one (`data-article`).
  archive: {
    kicker: '03 / FIELD-NOTE ARCHIVE',
    html: [
      `<h2 id="dialog-title">Notes from the workbench.</h2>`,
      `<p class="dialog-lede">A small collection of observations, not answers carved in stone.</p>`,
      `<div class="dialog-list">`,
      `<button class="dialog-item" data-article="constraints"><span><strong>The useful kind of constraint</strong><small>Systems / Design · 3 min</small></span><span>001 +</span></button>`,
      `<button class="dialog-item" data-article="maps"><span><strong>When an interface becomes a place</strong><small>Interfaces / Exploration · 4 min</small></span><span>002 +</span></button>`,
      `<button class="dialog-item" data-article="simulation"><span><strong>A little universe in a render loop</strong><small>Code / Simulation · 4 min</small></span><span>003 +</span></button>`,
      `</div>`,
      `<p class="demo-note">Sample field notes for this first expedition.</p>`,
    ].join(''),
  },
  // 04 — the relay: what is on the operator's mind. Sample copy.
  relay: {
    kicker: '04 / THE RELAY',
    html: [
      `<h2 id="dialog-title">Currently in orbit.</h2>`,
      `<p class="dialog-lede">A few questions keeping the lights on.</p>`,
      `<div class="relay-log">`,
      `<div class="relay-entry"><span>BUILD</span>`,
      `<p><strong>A home for unfinished things.</strong><br>Can a personal website feel like visiting someone's workspace?</p>`,
      `</div>`,
      `<div class="relay-entry"><span>TEST</span>`,
      `<p><strong>A more curious interface.</strong><br>How much exploration can a page invite while keeping everything easy to find?</p>`,
      `</div>`,
      `<div class="relay-entry"><span>NEXT</span>`,
      `<p><strong>The next specimen.</strong><br>A real project, its working demo, and the story of how it got here.</p>`,
      `</div>`,
      `</div>`,
      `<p class="demo-note">First-contact demo. The log will grow with the work.</p>`,
    ].join(''),
  },
};

/**
 * Fill the panel with one station.
 *
 * @param {{kicker: HTMLElement, content: HTMLElement}} panel
 *   the dialog's two slots; the shell owns them and passes them in
 * @param {string} name
 *   a key of `stationContent`; an unknown key leaves the panel as it was
 */
export function showStation(panel, name) {
  const station = stationContent[name];
  if (!station) return;
  panel.kicker.textContent = station.kicker;
  panel.content.innerHTML = station.html;
}

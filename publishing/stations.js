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
//   - The copy is the owner's. Nothing here may claim work that is not real.
//   - `html` is trusted, hand-authored HTML. Never put untrusted text into it.
//   - Every panel supplies `#dialog-title`. The shell focuses that heading and
//     reads the page title from it.
//   - The hangar list is written by hand. Keep it in step with projects.js,
//     specimens.js and the cards of index.html: a browser test opens each row.
//   - Each `html` is one string, written as short pieces joined with nothing
//     between them, so no stray whitespace reaches the page.

export const stationContent = {
  // 01 — the observation deck: who the operator is.
  operator: {
    kicker: '01 / OBSERVATION DECK',
    html: [
      `<h2 id="dialog-title">Hello from the outpost.</h2>`,
      `<div class="operator-bio">`,
      `<p>I'm a product engineer building tools that keep AI coding agents on track. Right now that's <em>gravity</em>.</p>`,
      `<p>This outpost is where I keep the things I build and the questions I haven't finished.</p>`,
      `</div>`,
    ].join(''),
  },
  // 02 — the experiment hangar: the projects (`data-project`), then the small toys (`data-demo`).
  hangar: {
    kicker: '02 / EXPERIMENT HANGAR',
    html: [
      `<h2 id="dialog-title">What's in the hangar.</h2>`,
      `<p class="dialog-lede">Three projects, and a few small toys made for this site.</p>`,
      `<div class="dialog-list">`,
      `<button class="dialog-item" data-project="drift"><span><strong>Drift</strong><small>A globe for reading the weather</small></span><span>01 +</span></button>`,
      `<button class="dialog-item" data-project="gravity"><span><strong>gravity</strong><small>Keeps a codebase coherent while AI agents change it</small></span><span>02 +</span></button>`,
      `<button class="dialog-item" data-project="gravi"><span><strong>Gravi</strong><small>The mascot who lives here</small></span><span>03 +</span></button>`,
      `</div>`,
      `<h3 class="hangar-toys">Small toys</h3>`,
      `<div class="dialog-list">`,
      `<button class="dialog-item" data-demo="orbit"><span><strong>Orbital Sandbox</strong><small>What can one simple force create?</small></span><span>TOY +</span></button>`,
      `<button class="dialog-item" data-demo="signal"><span><strong>Signal Garden</strong><small>Where does the noise end and the pattern begin?</small></span><span>TOY +</span></button>`,
      `<button class="dialog-item" data-demo="atlas"><span><strong>Trace Atlas</strong><small>What happens when an idea becomes a map?</small></span><span>TOY +</span></button>`,
      `</div>`,
    ].join(''),
  },
  // 03 — the field-note archive: empty until the owner writes the first note (`data-article`, notes.js).
  archive: {
    kicker: '03 / FIELD-NOTE ARCHIVE',
    html: [
      `<h2 id="dialog-title">Nothing filed yet.</h2>`,
      `<p class="dialog-lede">The first field note will be here when it's written.</p>`,
    ].join(''),
  },
  // 04 — the relay: what is on the operator's mind.
  relay: {
    kicker: '04 / THE RELAY',
    html: [
      `<h2 id="dialog-title">Currently in orbit.</h2>`,
      `<p class="dialog-lede">What's keeping the lights on.</p>`,
      `<div class="relay-log">`,
      `<div class="relay-entry"><span>BUILD</span>`,
      `<p><strong>gravity.</strong><br>Keeping a project's purpose beside its code.</p>`,
      `</div>`,
      `<div class="relay-entry"><span>NOW</span>`,
      `<p><strong>This outpost.</strong><br>Real projects have moved in where the samples were.</p>`,
      `</div>`,
      `<div class="relay-entry"><span>NEXT</span>`,
      `<p><strong>The first field note.</strong><br>Something learned along the way, written down.</p>`,
      `</div>`,
      `</div>`,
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

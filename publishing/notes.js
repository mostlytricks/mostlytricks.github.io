// publishing/notes.js — the field notes and their reading view.
//
// A field note is one article. It opens from any button that carries
// `data-article="<key>"` (the note index in index.html, and the archive
// station's list in stations.js), and has the route `#note/<key>`. The key is
// the property name in `articles`.
//
// Domain: publishing. Rules: .gravity/publishing/SPEC.md.
//   - All three notes are SAMPLE notes, and `meta` says so in the reading view.
//   - `body` is trusted, hand-authored HTML. Never put untrusted text into it.
//   - To add a note: add its record here, a row to the note index in
//     index.html, and a row to the archive station in stations.js. The route
//     works as soon as the key exists; the two rows are what make it findable.
//   - Each `body` is one string, written as short pieces joined with nothing
//     between them. Inside `<pre>` a line break is written as `\n`.

export const articles = {
  // 001 — Systems / Design.
  constraints: {
    title: 'The useful kind of constraint',
    meta: 'SYSTEMS / DESIGN · SAMPLE FIELD NOTE',
    body: [
      `<p>The first version of a project often has too many possible futures. `,
      `It could become an editor, a platform, a notebook, or a collection of toys. `,
      `The choices are exciting, but they don't tell you what to build on Monday.</p>`,
      `<p>A useful constraint gives an experiment an edge. `,
      `“One screen.” `,
      `“No account required.” `,
      `“One question, answered well.” `,
      `Each one reduces the number of decisions needed before there is something to try.</p>`,
      `<h3>Choose a constraint that teaches you something</h3>`,
      `<p>A limit is useful when it puts pressure on the question you care about. `,
      `If you're testing whether a spatial interface is understandable, start with a few destinations. `,
      `That lets you observe whether the spatial metaphor helps, without burying the result in content.</p>`,
      `<blockquote>The best first version makes a question easier to answer.</blockquote>`,
      `<p>Constraints have costs. `,
      `A single screen can't hold every detail. `,
      `A static site won't remember shared state. `,
      `Writing those costs down makes the tradeoff visible; it also tells you when the constraint has outlived its usefulness.</p>`,
      `<h3>A stopping rule helps</h3>`,
      `<p>Before building, choose an observable result. `,
      `Can a new visitor find a project? `,
      `Can they explain what it does after trying it? `,
      `Can they return to the place they started? `,
      `These are better signals than the number of components in the repository.</p>`,
      `<p>Once the experiment answers its question, keep what you learned. `,
      `The next version can have a different constraint.</p>`,
    ].join(''),
  },
  // 002 — Interfaces / Exploration.
  maps: {
    title: 'When an interface becomes a place',
    meta: 'INTERFACES / EXPLORATION · SAMPLE FIELD NOTE',
    body: [
      `<p>A list tells you what is available. `,
      `A place gives those things a relationship. `,
      `The laboratory is near the archive. `,
      `The relay is a little further away. `,
      `The layout suggests a small story before you read a word.</p>`,
      `<p>That feeling is useful for a personal site. `,
      `Visiting someone's work can feel like entering a workshop: there are finished objects, sketches, and things that are still on the bench.</p>`,
      `<h3>Make the places do real work</h3>`,
      `<p>Each location should have a clear purpose. `,
      `An archive opens writing. `,
      `A hangar opens experiments. `,
      `A label helps a visitor predict the result. `,
      `The scene earns its space when those predictions are accurate.</p>`,
      `<blockquote>A good map invites exploration and still lets you get somewhere directly.</blockquote>`,
      `<p>People arrive with different goals. `,
      `Some want to wander. `,
      `Others followed a link to a specific article. `,
      `A normal navigation bar and direct URLs give both kinds of visitors an appropriate path.</p>`,
      `<h3>The map is also an interface</h3>`,
      `<p>A beautiful building isn't automatically a usable button. `,
      `Keyboard focus, readable labels, adequate touch targets, and a straightforward way back all matter. `,
      `On a small screen, it's often better to preserve the destinations than to preserve every pixel of the desktop composition.</p>`,
      `<p>The reading view can be quieter than the map. `,
      `When someone chooses a field note, the scenery has already done its job. `,
      `Comfortable text, clear headings, and a stable URL take over.</p>`,
      `<p>A place makes the invitation memorable. The interface makes the invitation useful.</p>`,
    ].join(''),
  },
  // 003 — Code / Simulation. The note about the Orbital Sandbox specimen.
  simulation: {
    title: 'A little universe in a render loop',
    meta: 'CODE / SIMULATION · SAMPLE FIELD NOTE',
    body: [
      `<p>An orbital toy starts with a surprisingly small idea: every body accelerates toward a center. `,
      `Add position, velocity, and a trail, and a handful of dots begins to look like a system.</p>`,
      `<h3>Time is part of the model</h3>`,
      `<p>A browser doesn't render at a guaranteed frame rate. `,
      `Moving a body a fixed distance on every frame ties the simulation to the display. `,
      `Instead, measure elapsed time and update the model using a fixed step.</p>`,
      `<pre><code>accumulator += elapsedSeconds;\nwhile (accumulator >= step) {\n  updateVelocities(step);\n  updatePositions(step);\n  accumulator -= step;\n}\nrender();</code></pre>`,
      `<p>Cap the accumulated time after a long pause. `,
      `A background tab should resume with a manageable update, rather than trying to catch up every second it missed.</p>`,
      `<h3>Be honest about the toy</h3>`,
      `<p>This sandbox uses a fixed central mass. `,
      `The smaller bodies don't attract each other, and their trails are short visual histories. `,
      `That buys a clear interaction: add a body, change the central attraction, and watch the orbit respond.</p>`,
      `<blockquote>A simulation can be simple and still tell you exactly what it models.</blockquote>`,
      `<p>Numerical methods have limits. `,
      `Very close approaches need special handling, and large time steps can distort orbits. `,
      `A softened distance term and small integration steps keep this particular toy pleasant to explore; they don't turn it into a scientific ephemeris.</p>`,
      `<p>Once the motion is stable, the fun question returns: what happens if I change this?</p>`,
    ].join(''),
  },
};

/** The kicker every note shows: a note belongs to the archive station. */
const ARCHIVE_KICKER = '03 / FIELD-NOTE ARCHIVE';

/**
 * Fill the panel with one field note, in the quiet reading layout.
 *
 * @param {{kicker: HTMLElement, content: HTMLElement}} panel
 *   the dialog's two slots; the shell owns them and passes them in
 * @param {string} id
 *   a key of `articles`; an unknown key leaves the panel as it was
 */
export function showArticle(panel, id) {
  const article = articles[id];
  if (!article) return;
  panel.kicker.textContent = ARCHIVE_KICKER;
  panel.content.innerHTML = [
    // `data-open` makes this an ordinary station button: the shell routes it.
    '<button class="back-button" data-open="archive">‹ Back to the archive</button>',
    '<article class="reading">',
    `<p class="article-meta">${article.meta}</p>`,
    `<h2 id="dialog-title">${article.title}</h2>`,
    article.body,
    '</article>',
  ].join('');
}

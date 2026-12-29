// publishing/specimens.js — the three interactive specimens.
//
// A specimen is a small canvas experiment: the Orbital Sandbox, the Signal
// Garden and the Trace Atlas. Each one is drawn in three places:
//   1. drawPreview()  the small live preview on its card in index.html
//   2. showDemo()     its panel, with the stage and the controls
//   3. startDemo()    the experiment itself, running inside that panel
// A specimen opens from any button that carries `data-demo="<key>"` (the cards
// in index.html, and the hangar station's list in stations.js), and has the
// route `#experiment/<key>`. The key is the property name in `demoInfo`.
//
// Domain: publishing. Rules: .gravity/publishing/SPEC.md.
//   - These are DEMO specimens. Each panel ends with a note that says what the
//     specimen is and what it is not.
//   - The orbital sandbox is a visual toy, not a solver: one fixed central
//     mass, bodies that do not attract each other, a softened distance.
//   - startDemo() returns a cleanup function. The shell calls it before the
//     panel is replaced or closed. It must stop the animation frame and
//     disconnect the resize observer, or the experiment keeps running unseen.
//   - Anything that can grow while a specimen runs is capped (bodies, trails).
//   - Coordinates are fractions of the canvas (0..1), so a specimen looks the
//     same at any size.

// One record per specimen.
//   title, kicker, description, hint   the words in the panel
//   label, min, max, value, unit       the one slider, and where Reset returns it
//   add                                the label of the action button
// The atlas has no slider and no action button: topic buttons take their place.
export const demoInfo = {
  // EX–001 — a fixed central mass and a few bodies.
  orbit: {
    title: 'Orbital Sandbox',
    kicker: 'EX–001 / SIMULATION',
    description: 'A fixed central mass. A few small bodies. Change the attraction or add a body and see what happens.',
    label: 'Central attraction',
    min: 20,
    max: 180,
    value: 80,
    unit: '%',
    hint: 'Click the field to add a body. Space pauses the simulation.',
    add: 'Add a body',
  },
  // EX–002 — nine layered waves.
  signal: {
    title: 'Signal Garden',
    kicker: 'EX–002 / GENERATIVE SYSTEM',
    description: 'Nine overlapping waveforms. Tune their density to move between a quiet pattern and a restless interference field.',
    label: 'Wave density',
    min: 10,
    max: 120,
    value: 45,
    unit: '',
    hint: 'Change the density, or plant a new arrangement of waves.',
    add: 'Plant new seed',
  },
  // EX–003 — a small map of linked topics.
  atlas: {
    title: 'Trace Atlas',
    kicker: 'EX–003 / KNOWLEDGE EXPLORER',
    description: 'An idea is rarely alone. Select a node to follow the connections between systems, interfaces, and the questions they raise.',
    hint: 'Select a node in the map, or use the topic buttons below.',
  },
};

/** The controls under the atlas: a row of topic buttons, filled in by startDemo(), and the text for the selected topic. */
const ATLAS_CONTROLS = [
  '<div class="topic-buttons" aria-label="Explore map topics"></div>',
  '<p class="atlas-info" role="status" aria-live="polite"></p>',
].join('');

/** The controls under a slider specimen: the slider, three buttons and a status line. */
function sliderControls(demo) {
  return [
    '<div class="simulation-controls">',
    '<div class="range-control">',
    `<label for="demo-range">${demo.label}<output id="range-output">${demo.value}${demo.unit}</output></label>`,
    `<input id="demo-range" type="range" min="${demo.min}" max="${demo.max}" value="${demo.value}" aria-label="${demo.label}">`,
    '</div>',
    `<button class="control-button" id="demo-add">${demo.add}</button>`,
    '<button class="control-button" id="demo-pause">Pause</button>',
    '<button class="control-button" id="demo-reset">Reset</button>',
    '</div>',
    '<p class="demo-stat" id="demo-stat" role="status" aria-live="polite"></p>',
  ].join('');
}

/** What each specimen honestly is. Shown at the foot of its panel. */
function honestyNote(id) {
  return id === 'orbit' ? 'Visual toy: central gravity only, with softened close approaches.'
    : id === 'signal' ? 'A generative visualization of layered sine waves, not live sensor data.'
    : 'An illustrative map of ideas, not a connected knowledge database.';
}

/**
 * Fill the panel with one specimen: its stage and its controls. The specimen
 * does not run yet; the shell calls startDemo() once the panel is on screen.
 *
 * @param {{kicker: HTMLElement, content: HTMLElement}} panel
 *   the dialog's two slots; the shell owns them and passes them in
 * @param {string} id
 *   a key of `demoInfo`; an unknown key leaves the panel as it was
 */
export function showDemo(panel, id) {
  const demo = demoInfo[id];
  if (!demo) return;
  panel.kicker.textContent = demo.kicker;
  panel.content.innerHTML = [
    // `data-open` makes this an ordinary station button: the shell routes it.
    '<button class="back-button" data-open="hangar">‹ Back to the hangar</button>',
    `<h2 id="dialog-title">${demo.title}</h2>`,
    `<p class="dialog-lede">${demo.description}</p>`,
    '<div class="simulation-stage">',
    // The canvas takes keyboard focus: startDemo() gives it key controls.
    `<canvas id="demo-canvas" tabindex="0" role="img" aria-label="${demo.title} interactive visualization"></canvas>`,
    `<span class="canvas-hint">${demo.hint}</span>`,
    '</div>',
    id === 'atlas' ? ATLAS_CONTROLS : sliderControls(demo),
    `<p class="demo-note">Demo specimen for this outpost. ${honestyNote(id)}</p>`,
  ].join('');
}

/**
 * Size a canvas for the screen it is on and return a context that draws in CSS
 * pixels. Setting the width also clears the canvas and resets the context, so
 * call this before a full redraw, not in the middle of one.
 */
function prepareCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  // Sharp on high-density screens, but never more than 2x: beyond that the cost outgrows the gain.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w: rect.width, h: rect.height };
}

/**
 * Draw one frame of a card preview. Which preview is read from the canvas's
 * `data-preview` attribute. The shell's atmosphere loop calls this for every
 * preview on screen, with a clock that stops while motion is paused.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {number} time  the preview clock; 0 gives the still frame
 */
export function drawPreview(canvas, time = 0) {
  const { ctx, w, h } = prepareCanvas(canvas);
  const kind = canvas.dataset.preview;
  if (kind === 'orbit') {
    // Three tilted orbit rings, a sun, and one body travelling on each ring.
    ctx.strokeStyle = '#97748d55';
    for (const scale of [0.23, 0.35, 0.46]) {
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, w * scale, h * scale * 0.55, -0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffbc7d';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 12, 0, Math.PI * 2);
    ctx.fill();
    [0.23, 0.35, 0.46].forEach((scale, i) => {
      // Outer bodies move more slowly, and each starts at its own angle.
      const a = time * 0.3 / (i + 1) + i * 2.2;
      const x = w * 0.5 + Math.cos(a) * w * scale;
      const y = h * 0.5 + Math.sin(a) * h * scale * 0.55;
      ctx.fillStyle = ['#9bcdd5', '#b79be6', '#edb68b'][i];
      ctx.beginPath();
      ctx.arc(x, y, 4 + i, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'signal') {
    // Nine stacked waves; each is a slow wave with a faster ripple on top.
    for (let row = 0; row < 9; row++) {
      ctx.strokeStyle = `rgba(141,216,205,${0.2 + row * 0.06})`;
      ctx.beginPath();
      for (let x = 30; x < w - 30; x += 3) {
        const y = h * 0.3 + row * 11 + Math.sin(x / 36 + row * 0.45 + time * 0.3) * 17 + Math.sin(x / 14 - time * 0.4) * 5;
        x === 30 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    // The atlas: a still star of nodes around one centre. The first point is the centre.
    const points = [[0.5, 0.5], [0.3, 0.35], [0.7, 0.27], [0.8, 0.64], [0.57, 0.79], [0.26, 0.7], [0.17, 0.45], [0.46, 0.2], [0.74, 0.8]];
    ctx.strokeStyle = '#927aad66';
    points.slice(1).forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.5);
      ctx.lineTo(x * w, y * h);
      ctx.stroke();
    });
    points.forEach(([x, y], i) => {
      ctx.fillStyle = i === 0 ? '#ffbc7d' : '#b29bd8';
      ctx.fillRect(x * w - 3, y * h - 3, i === 0 ? 8 : 5, i === 0 ? 8 : 5);
    });
  }
}

/** The topics of the Trace Atlas. `x`, `y` are fractions of the map; `links` are indexes into this list. */
const ATLAS_NODES = [
  { name: 'Curiosity', x: 0.5, y: 0.44, text: 'The starting point. A question gives the work its direction.', links: [1, 2, 3] },
  { name: 'Systems', x: 0.23, y: 0.28, text: 'Look for parts, boundaries, feedback, and the behavior that appears between them.', links: [0, 4, 5] },
  { name: 'Interfaces', x: 0.78, y: 0.3, text: 'The place where a system becomes something a person can understand and use.', links: [0, 5, 6] },
  { name: 'Experiments', x: 0.48, y: 0.76, text: 'Turn a guess into something observable. Change one thing and see what follows.', links: [0, 4, 6] },
  { name: 'Simulation', x: 0.16, y: 0.69, text: 'Build a small model, state its limits, and explore the consequences of its rules.', links: [1, 3] },
  { name: 'Constraints', x: 0.5, y: 0.14, text: 'Make the possibility space small enough to learn something from a first version.', links: [1, 2] },
  { name: 'Field notes', x: 0.82, y: 0.72, text: 'Keep the evidence: what you tried, what surprised you, and what you will try next.', links: [2, 3] },
];

/** Body and wave colours, used in turn. */
const COLORS = ['#ffbc7d', '#a6d8e1', '#b4a0f0', '#f19ec0', '#becba7'];

// The orbit simulation advances in fixed steps of 1/120 s, however fast the
// screen redraws. A frame that arrives late runs several steps; a frame after a
// long pause is counted as 0.05 s at most, so a tab that was in the background
// resumes gently and does not try to catch up.
const ORBIT_STEP = 1 / 120;
const LONGEST_FRAME = 0.05;
const MOST_BODIES = 40;       // adding a 41st body removes the oldest
const LONGEST_TRAIL = 160;    // points kept in the line behind each body
// Where the atlas map sits inside its canvas. Drawing and pointer selection
// both use these, so a click lands on the node that is drawn there.
const ATLAS_PAD = 46;
const ATLAS_TOP = 15;
const ATLAS_BOTTOM = 65;      // space kept under the map for the labels and the hint

/**
 * Run one specimen inside the panel that showDemo() has just filled.
 *
 * @param {{kicker: HTMLElement, content: HTMLElement}} panel
 *   the dialog's two slots; the shell owns them and passes them in
 * @param {string} id  'orbit', 'signal' or 'atlas'
 * @param {{startPaused?: boolean}} [options]
 *   startPaused: begin paused. The shell passes the visitor's reduced-motion
 *   preference here; the Pause button and the Space key change it afterwards.
 * @returns {() => void}
 *   the cleanup. Call it before the panel is replaced or closed.
 */
export function startDemo(panel, id, { startPaused = false } = {}) {
  const { content } = panel;
  const canvas = content.querySelector('#demo-canvas');
  let { ctx, w, h } = prepareCanvas(canvas);
  let disposed = false;   // set by the cleanup; stops every later draw and frame
  let frame = 0;          // the pending animation frame, so the cleanup can cancel it
  let running = !startPaused;
  // The slider's value: central attraction for the orbit, wave density for the signal.
  let parameter = Number(content.querySelector('#demo-range')?.value || 45);
  let phase = 0;          // signal: how far the waves have travelled
  let seed = 4;           // signal: which arrangement of waves
  let accumulator = 0;    // orbit: simulated time not yet spent on a step
  let last = performance.now();
  let bodies = [];        // orbit: {x, y, vx, vy, color, trail}
  let selected = 0;       // atlas: index of the chosen topic

  // The panel can change size (a rotated phone, a resized window). Re-fit the canvas and redraw.
  const resize = new ResizeObserver(() => {
    ({ ctx, w, h } = prepareCanvas(canvas));
    draw();
  });
  resize.observe(canvas);

  // ---- orbit: the model ----------------------------------------------------

  /** Strength of the central pull. The slider's default, 80, gives 0.055. */
  const G = () => 0.055 * parameter / 80;

  /** Add a body on a circular orbit through (x, y). With no arguments it lands near the top, at random. */
  function addBody(x = 0.5 + Math.random() * 0.2, y = 0.18 + Math.random() * 0.05) {
    const dx = x - 0.5;
    const dy = y - 0.5;
    // The distance used for the speed is at least 0.08, so a body dropped on the centre does not start absurdly fast.
    const r = Math.max(0.08, Math.hypot(dx, dy));
    // The speed that keeps a circle at this distance, at right angles to the line to the centre.
    const speed = Math.sqrt(G() / r);
    bodies.push({ x, y, vx: -dy / r * speed, vy: dx / r * speed, color: COLORS[bodies.length % COLORS.length], trail: [] });
    if (bodies.length > MOST_BODIES) bodies.shift();
    updateStat();
    draw();
  }

  function resetBodies() {
    bodies = [];
    addBody(0.5, 0.24);
    addBody(0.78, 0.5);
    addBody(0.5, 0.88);
  }

  /** Advance every body by `dt` seconds: pull towards the centre, then move. */
  function step(dt) {
    for (const b of bodies) {
      const dx = 0.5 - b.x;
      const dy = 0.5 - b.y;
      // Distance cubed, softened by 0.0015 so a body passing through the centre is not flung away.
      const d = Math.pow(dx * dx + dy * dy + 0.0015, 1.5);
      b.vx += G() * dx / d * dt;
      b.vy += G() * dy / d * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
  }

  // ---- the status line -------------------------------------------------------

  /** Write the line under the controls. The atlas has no such line, so this does nothing there. */
  function updateStat() {
    const stat = content.querySelector('#demo-stat');
    if (stat) {
      stat.textContent = id === 'orbit'
        ? `${bodies.length} BODIES / CENTRAL MASS ${parameter}%`
        : `SEED ${seed.toString().padStart(3, '0')} / 9 LAYERED WAVEFORMS`;
    }
  }

  // ---- drawing -----------------------------------------------------------------

  function draw() {
    if (disposed) return;
    // Every specimen sits on the same dark stage with a faint 32px grid.
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0d111c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#afa2d00b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    if (id === 'orbit') drawOrbit();
    else if (id === 'signal') drawSignal();
    else drawAtlas();
  }

  function drawOrbit() {
    // The model is a unit square centred on (0.5, 0.5); `scale` fits it to the shorter side of the canvas.
    const scale = Math.min(w, h) * 0.85;
    const cx = w / 2;
    const cy = h / 2;
    // Three guide rings.
    ctx.strokeStyle = '#b4a0f025';
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.arc(cx, cy, scale * r * 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The central mass and its glow.
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 45);
    glow.addColorStop(0, '#ffbc7d55');
    glow.addColorStop(1, '#ffbc7d00');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 45, cy - 45, 90, 90);
    ctx.fillStyle = '#ffbc7d';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    // Each body: its trail, half transparent, then the body itself.
    bodies.forEach(b => {
      ctx.strokeStyle = b.color + '80';
      ctx.beginPath();
      b.trail.forEach(([x, y], i) => (i
        ? ctx.lineTo(cx + (x - 0.5) * scale, cy + (y - 0.5) * scale)
        : ctx.moveTo(cx + (x - 0.5) * scale, cy + (y - 0.5) * scale)));
      ctx.stroke();
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(cx + (b.x - 0.5) * scale, cy + (b.y - 0.5) * scale, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawSignal() {
    // Nine waves. The slider sets how many crests fit across the canvas; the seed shifts the second wave.
    for (let row = 0; row < 9; row++) {
      ctx.strokeStyle = COLORS[row % COLORS.length] + (row % 2 ? 'a0' : '70');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const y = h * 0.3 + row * 14 + Math.sin(x / w * parameter / 2 + row * 0.55 + phase) * 22 + Math.sin(x / w * parameter * 0.23 + seed + phase * 0.7) * 12;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawAtlas() {
    const mapW = w - 2 * ATLAS_PAD;
    const mapH = h - ATLAS_BOTTOM;
    const xy = n => [ATLAS_PAD + n.x * mapW, ATLAS_TOP + n.y * mapH];
    // Links first, each drawn once (from the lower index); the selected topic's links are amber.
    ATLAS_NODES.forEach((n, i) => n.links.filter(j => j > i).forEach(j => {
      const [x, y] = xy(n);
      const [xx, yy] = xy(ATLAS_NODES[j]);
      ctx.strokeStyle = i === selected || j === selected ? '#ffbc7d99' : '#b4a0f038';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(xx, yy);
      ctx.stroke();
    }));
    // Then the nodes and their labels, over the links.
    ATLAS_NODES.forEach((n, i) => {
      const [x, y] = xy(n);
      ctx.fillStyle = i === selected ? '#ffbc7d' : '#b4a0f0';
      ctx.fillRect(x - 4, y - 4, 8, 8);
      if (i === selected) {
        ctx.strokeStyle = '#ffbc7d66';
        ctx.strokeRect(x - 10, y - 10, 20, 20);
      }
      ctx.font = '12px Plex,monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = i === selected ? '#ffbc7d' : '#cabbdc';
      ctx.fillText(n.name, x, y + 25);
    });
  }

  // ---- the animation frame (orbit and signal) -----------------------------------

  function tick(now) {
    if (disposed) return;
    const elapsed = Math.min((now - last) / 1000, LONGEST_FRAME);
    last = now;
    if (running && !document.hidden) {
      if (id === 'orbit') {
        accumulator += elapsed;
        while (accumulator >= ORBIT_STEP) {
          step(ORBIT_STEP);
          accumulator -= ORBIT_STEP;
        }
        // Drop a body that has left for good or whose numbers have broken.
        const previousCount = bodies.length;
        bodies = bodies.filter(b => Number.isFinite(b.x) && Number.isFinite(b.y) && Math.abs(b.x - 0.5) < 4 && Math.abs(b.y - 0.5) < 4);
        if (bodies.length !== previousCount) updateStat();
        bodies.forEach(b => {
          b.trail.push([b.x, b.y]);
          if (b.trail.length > LONGEST_TRAIL) b.trail.shift();
        });
      } else {
        phase += elapsed * 0.5;
      }
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  // ---- controls ------------------------------------------------------------------

  if (id === 'atlas') {
    // The atlas does not animate: it redraws only when the selection changes.
    const buttons = content.querySelector('.topic-buttons');
    ATLAS_NODES.forEach((node, index) => {
      const button = document.createElement('button');
      button.textContent = node.name;
      button.className = 'topic-button';
      button.addEventListener('click', () => selectNode(index));
      buttons.append(button);
    });

    // The selection is shown three ways: on the canvas, as text, and as the pressed topic button.
    // The canvas is an image to assistive technology, so the text and the buttons carry it there.
    function selectNode(index) {
      selected = index;
      content.querySelector('.atlas-info').innerHTML = `<strong>${ATLAS_NODES[index].name}</strong> — ${ATLAS_NODES[index].text}`;
      buttons.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      draw();
    }

    // Pointer: choose the nearest node within 40px.
    canvas.addEventListener('pointerdown', event => {
      const r = canvas.getBoundingClientRect();
      const x = event.clientX - r.left;
      const y = event.clientY - r.top;
      let distance = 40;
      let index = -1;
      ATLAS_NODES.forEach((n, i) => {
        const d = Math.hypot(ATLAS_PAD + n.x * (w - 2 * ATLAS_PAD) - x, ATLAS_TOP + n.y * (h - ATLAS_BOTTOM) - y);
        if (d < distance) {
          distance = d;
          index = i;
        }
      });
      if (index >= 0) selectNode(index);
    });

    // Keyboard: the arrow keys step through the topics and wrap around.
    canvas.addEventListener('keydown', event => {
      if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        selectNode((selected + direction + ATLAS_NODES.length) % ATLAS_NODES.length);
      }
    });

    selectNode(0);
    draw();
  } else {
    const slider = content.querySelector('#demo-range');
    const pause = content.querySelector('#demo-pause');

    /** Make the Pause button say what pressing it will do. */
    function setPlayback() {
      pause.textContent = running ? 'Pause' : 'Resume';
      pause.setAttribute('aria-pressed', String(!running));
    }

    slider.addEventListener('input', () => {
      parameter = Number(slider.value);
      content.querySelector('#range-output').textContent = `${parameter}${demoInfo[id].unit}`;
      updateStat();
      draw();
    });

    pause.addEventListener('click', () => {
      running = !running;
      setPlayback();
    });

    // The action button: a new body for the orbit, a new arrangement for the signal.
    content.querySelector('#demo-add').addEventListener('click', () => {
      if (id === 'orbit') {
        addBody();
      } else {
        seed++;
        updateStat();
        draw();
      }
    });

    // Reset returns the slider and the specimen to where they started. It does not change paused/running.
    content.querySelector('#demo-reset').addEventListener('click', () => {
      parameter = demoInfo[id].value;
      slider.value = parameter;
      content.querySelector('#range-output').textContent = `${parameter}${demoInfo[id].unit}`;
      phase = 0;
      seed = 4;
      if (id === 'orbit') resetBodies();
      updateStat();
      draw();
    });

    if (id === 'orbit') {
      resetBodies();
      // Pointer: add a body where the visitor clicks, unless that is on the central mass.
      canvas.addEventListener('pointerdown', event => {
        const rect = canvas.getBoundingClientRect();
        const scale = Math.min(w, h) * 0.85;
        const x = 0.5 + (event.clientX - rect.left - w * 0.5) / scale;
        const y = 0.5 + (event.clientY - rect.top - h * 0.5) / scale;
        if (Math.hypot(x - 0.5, y - 0.5) > 0.08) addBody(x, y);
      });
    }

    // Keyboard, with the canvas focused: Space pauses or resumes; Enter adds a body (orbit only).
    canvas.addEventListener('keydown', event => {
      if (event.code === 'Space') {
        event.preventDefault();
        running = !running;
        setPlayback();
      }
      if (event.key === 'Enter' && id === 'orbit') {
        event.preventDefault();
        addBody();
      }
    });

    setPlayback();
    updateStat();
    frame = requestAnimationFrame(tick);
  }

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
  };
}

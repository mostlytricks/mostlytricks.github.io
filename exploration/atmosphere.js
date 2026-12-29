// exploration/atmosphere.js — motion and sound: the parts of the outpost that move or hum.
//
//   motion   the "Pause atmosphere" button, the visitor's reduced-motion
//            preference, and the loop that keeps the card previews moving
//   sound    the "Sound" button and its quiet drone
// Both are extras. Sound is off until the visitor asks for it. Motion starts
// paused for a visitor who prefers reduced motion, and can always be paused.
//
// Domain: exploration. Rules: .gravity/exploration/SPEC.md.

import { drawPreview } from '../publishing/specimens.js';

// ---- motion ----------------------------------------------------------------

/** The visitor's system preference. The shell also reads it, to start a specimen paused. */
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let atmospherePaused = reducedMotion.matches;
const motionButton = document.querySelector('#motion-toggle');

/** Pause or resume the ambient motion, and make the button say what pressing it will do. */
function setMotion(paused) {
  atmospherePaused = paused;
  // The stylesheet pauses every CSS animation under this class.
  document.body.classList.toggle('atmosphere-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.innerHTML = paused
    ? 'Resume atmosphere <span aria-hidden="true">▷</span>'
    : 'Pause atmosphere <span aria-hidden="true">Ⅱ</span>';
}

// ---- the card previews -----------------------------------------------------

/** The three preview canvases in the experiment catalog. */
const previews = [...document.querySelectorAll('[data-preview]')];
let previewTime = 0;   // the previews' own clock; it stands still while motion is paused
let lastPreview = 0;   // when the previews were last redrawn

function animatePreviews(time) {
  // About 14 redraws a second is enough for slow ambient motion.
  if (time - lastPreview > 70) {
    if (!document.hidden && !atmospherePaused) previewTime += 0.07;
    previews.forEach(c => {
      // Redraw only the previews that are on screen. Redrawing also re-fits a canvas whose card has changed size.
      const r = c.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) drawPreview(c, previewTime);
    });
    lastPreview = time;
  }
  requestAnimationFrame(animatePreviews);
}

// ---- sound -----------------------------------------------------------------

let audio = null;           // the AudioContext, created on the first press: browsers refuse sound before a user gesture
let audioEnabled = false;
const audioButton = document.querySelector('#audio-toggle');

async function toggleAudio() {
  try {
    if (!audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Audio unavailable');
      audio = new AudioContext();
      // A very quiet drone: three sine tones, the lowest one loudest.
      const master = audio.createGain();
      master.gain.value = 0.025;
      master.connect(audio.destination);
      [55, 82.41, 110.1].forEach((frequency, i) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.value = i === 0 ? 0.55 : 0.18;
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start();
      });
    }
    audioEnabled = !audioEnabled;
    if (audioEnabled) await audio.resume();
    else await audio.suspend();
    audioButton.setAttribute('aria-pressed', String(audioEnabled));
    audioButton.lastElementChild.textContent = audioEnabled ? 'Sound on' : 'Sound off';
  } catch {
    // No audio here: say so to assistive technology, and leave the button in a clear state.
    document.querySelector('#announcement').textContent = 'Ambient sound is not available in this browser.';
    audioEnabled = false;
    audioButton.setAttribute('aria-pressed', 'false');
    audioButton.lastElementChild.textContent = 'Unavailable';
  }
}

/** Set up motion, start the previews, and wire the sound button. Call once, at start-up. */
export function initAtmosphere() {
  setMotion(atmospherePaused);
  motionButton.addEventListener('click', () => setMotion(!atmospherePaused));
  // Follow the system preference when it changes while the page is open.
  reducedMotion.addEventListener('change', event => setMotion(event.matches));

  previews.forEach(c => drawPreview(c));
  requestAnimationFrame(animatePreviews);

  audioButton.addEventListener('click', toggleAudio);
  // Go quiet while the tab is hidden, and come back when it returns.
  document.addEventListener('visibilitychange', async () => {
    if (audio && audioEnabled) {
      try {
        document.hidden ? await audio.suspend() : await audio.resume();
      } catch { /* Browser policy may defer resuming until another user gesture. */ }
    }
  });
}

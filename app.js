// app.js — the entry point. index.html loads this one module.
//
// The site is two domains, and the code is filed by domain:
//   exploration/   the shell: the dialog, routes, history, focus, motion, sound
//   publishing/    the content: stations, field notes, specimens
// exploration imports from publishing, never the other way round; scripts/check.mjs
// fails if a publishing file imports the shell. What crosses between the two is
// small: the shell passes publishing the panel to fill, and publishing hands a
// running specimen's cleanup back.
//
// The three calls below are the start-up order. The route in the address bar
// opens last, once motion and sound are set up.

import { initShell, openInitialRoute } from './exploration/shell.js';
import { initAtmosphere } from './exploration/atmosphere.js';
import { initGraviCompanion } from './exploration/gravi-companion.js';

initShell();
initAtmosphere();
openInitialRoute();
initGraviCompanion();

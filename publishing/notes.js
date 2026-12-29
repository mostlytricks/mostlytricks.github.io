// publishing/notes.js — the field notes and their reading view.
//
// A field note is one article. It opens from any button that carries
// `data-article="<key>"` (the archive station's list in
// stations.js), and has the route `#note/<key>`. The key is
// the property name in `articles`.
//
// Domain: publishing. Rules: .gravity/publishing/SPEC.md.
//   - No note is published. The three samples left on 2026-12-30; a note here is one
//     the owner wrote. A record is {title, meta, body}.
//   - `body` is trusted, hand-authored HTML. Never put untrusted text into it.
//   - To add a note: add its record here and a row to the archive station in
//     stations.js. The route works as soon as the key exists; the row is what
//     makes it findable.
//   - Each `body` is one string, written as short pieces joined with nothing
//     between them. Inside `<pre>` a line break is written as `\n`.

export const articles = {};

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

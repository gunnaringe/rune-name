# Rune name

This is a small project "seeing your name in Runes".

If you see any errors, please let me know by creating an issue or make a pull request.

## Sources
- https://www.vikingrune.com/
- https://en.wikipedia.org/wiki/Runic_(Unicode_block)
- https://www.norron-mytologi.info/diverse/runeskrift.htm

## Development

Plain HTML/CSS/JS in `site/`, no build step. Serve it locally with
`python3 -m http.server -d site` and open http://localhost:8000.

- `index.html` + `app.js` — the translator; alphabets in `long-branch.js`,
  `short-twig.js`, `elder-futhark.js`; `letters.js` turns a typed name into
  letters those know (accents, þ/ð, word spacing).
- `settings.html` + `settings.js` — settings, stored in `localStorage`:
  `theme` (`norse` (default)/`normal`/`hacker`), `doubles` (`both`/`once`: write double
  letters once, like on the rune stones), `th` (`thorn` (default): th as ᚦ, as
  written; `t`: as ᛏ, the way Norwegian names like Thea say it; typed þ/ð
  are ᚦ either way), `ship` (Norse theme only: `longship` (default),
  `gokstad`, `oseberg`, `knarr`, `faering`) and `lang` (`auto`/`nb`/`nn`/`is`/`en`).
- The name is kept in the URL as `/?n=<name>` while typing, so the address
  can be copied and shared; such links open with the name filled in.
- `i18n.js` — all UI strings, wired via `data-i18n` attributes.
- `theme.js` — loaded in `<head>` so the theme applies before first paint.
- The ships in the Norse theme are inline SVG in `index.html`, one
  `<g class="ship ship-<name>">` each, styled and animated in `style.css`.
  `theme.js` puts the chosen one on `<html data-ship>` and CSS shows only that
  ship and its caption. The "Next ship" button by the caption steps
  through `SHIPS` (from `theme.js`) and stores the same `ship` setting. Rowers and oars share one 2.6 s stroke, ships marked
  `sailing` heel and fill their sail instead; with reduced motion the
  `transform` attributes give a still pose. A new ship needs its drawing, a
  `.ship-name` caption, an entry in `theme.js`, the CSS show rule, a settings
  choice and texts in `i18n.js` (the tests check all but the CSS).
- `sw.js` — network-first offline support. Must stay at `/sw.js`.
- `fonts/` — self-hosted Junicode (subset to Latin + Runic) and VT323, both SIL OFL.

### Checks

Tools via `mise install` (Node and prek; the site itself needs neither).
`prek install` once, and every commit runs the hooks in `prek.toml`:
whitespace and YAML/JSON checks, a JavaScript syntax check and the rune
tests in `tests/` (`node --test tests/*.test.mjs`). CI runs the same on
every PR and push to `main` (`prek run --all-files`).

## Hosting

Cloudflare Pages project `rune-name` (root directory `site`), served at
https://runenavn.apphub.casa and https://runenavn.cc. Pushing to `main`
deploys; every branch gets a preview at `https://<branch>.rune-name.pages.dev`.

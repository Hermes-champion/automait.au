# _r4: R4 design notes and scripts

Not published (Jekyll skips `_` folders). Full notes: `README.md` here; read it before changing the shell.

## Files
- `apply_shell.py`: puts the R4 header, footer and fonts on a page still in the old layout (`<header class="top dark">` / `<footer class="dark">`). Safe to re-run; skips pages that already carry `<meta name="automait-design" content="r4">`. Its `SKIP` set lists pages it never touches.
- `new_pages.py`: builds `/trades/`, `/about/`, `/session/`, `/work/`. Edit copy there and re-run, or edit the page directly and stop using the script for that page (README).
- `build_home.py`: one-time build of `/index.html`. `/index.html` is the source now (README).

## Conventions (from README.md)
- Shell: `<header class="r4n">`, `<footer class="r4f">`, script `/assets/r4/site.js`.
- Cache-busting `?v=` on `assets/site.css` and `assets/r4/site.js` links: bump it in every page when you change either file. The README says `r4-2`; pages now use `site.css?v=r4-4` and `site.js?v=r4-2`, so check the current value with a search first.
- Copy rules in README: facts only, Australian English, no em or en dashes, sentence case headings.

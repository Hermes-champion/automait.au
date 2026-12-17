# automait.au

The AUTOMAIT website: a static site (plain HTML, CSS and JS, no build step, no package.json).

## Hosting (as set in GitHub)
- GitHub Pages, "legacy" Jekyll build from `main`, folder `/`. `CNAME` = automait.au. A push to `main` publishes the site.
- Jekyll does not publish folders starting with `_` (see `_r4/README.md`), so `_booking/` and `_r4/` are notes and source only.
- The booking API is a separate Cloudflare Pages project; see `_booking/`.
- There is no `vercel.json` in this repo.

## Layout
- One folder per page: `<path>/index.html` (about, book, blog, shop, templates, tools, trades, work, session, privacy, terms, thanks, free, d, oauth).
- `index.html` is the home; `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt` sit at the root.
- Shared look: `assets/site.css` + `assets/r4/site.js` (the "R4" design, notes in `_r4/README.md`).
- `robots.txt` blocks `/oauth/`, `/thanks/`, `/d/`, `/social/`.

## Run locally
Any static server from the repo root, e.g. `python -m http.server`, then open http://localhost:8000/.

## Folder notes
- `_r4/CLAUDE.md`: design shell scripts and R4 rules
- `_booking/CLAUDE.md`: booking backend (Cloudflare Pages Functions)
- `assets/CLAUDE.md`: shared CSS/JS, vendor libraries, product images
- `blog/CLAUDE.md`: posts and the blog index
- `shop/CLAUDE.md`, `templates/CLAUDE.md`: product pages
- `tools/CLAUDE.md`: free calculators
- `thanks/CLAUDE.md`: post-purchase download pages
- `work/CLAUDE.md`: our work page and sample files
- `social/CLAUDE.md`: social post images

GitHub Pages publishes every file it is not told to skip. `_config.yml` lists each CLAUDE.md under `exclude` (folders starting with `_` are skipped anyway). A new folder note must be added there too, or it goes live.

# automait.au, R4 design (14 Dec 2026)

Folders starting with `_` are not published by GitHub Pages (Jekyll), so this folder is notes and scripts only.

## What changed
- Every page now uses the R4 look: night, then dawn, then a warm morning. Fonts: Anybody (headings), Schibsted Grotesk (body), Martian Mono (labels).
- `/` is the R4 home (3D paper storm). It has its own files: `assets/r4/home.css`, `home.js`, `world.js`, and the libraries in `assets/r4/vendor/` (three.js 0.187.0, GSAP 3.15.1, Lenis 1.3.27). Everything is served from automait.au. Do not edit the vendor files.
- New pages: `/trades/` (what used to be the home's services and kit sections), `/about/`, `/session/`. `/work/` was rebuilt.
- Old home links `/#kit` and `/#services` still work: the home sends them to `/trades/#kit` and `/trades/#setups`. Link to the new addresses from now on.
- Every other page keeps its own content, ids, prices, Stripe and Etsy links and JSON-LD. Only the header, footer and fonts were swapped, plus the shared stylesheet `assets/site.css`, which now restyles the old class names (`.phero`, `.pc`, `.tp`, `.plist a.card2`, `.faq details` and so on). Page styles inside a page still work.

## The shell
- Header: `<header class="r4n">` (floating nav, phone menu `#r4menu`). Footer: `<footer class="r4f">`. Script: `/assets/r4/site.js` (menu, nav colour, reveals, headline blur, magnetic button).
- Each R4 page has `<meta name="automait-design" content="r4">` in its head.
- Cache: links carry `?v=r4-1`. When you change `assets/site.css` or `assets/r4/site.js`, bump the number in every page (search and replace `v=r4-1`).

## Adding a blog post
1. Easiest: copy an existing post folder (they are all R4 now) and replace the title, meta, canonical, JSON-LD, hero and `.prose` body.
2. If you start from a draft in the old layout (`<header class="top dark">` and `<footer class="dark">`), copy it into `blog/<slug>/index.html` and run:
   `python3 _r4/apply_shell.py blog/<slug>/index.html`
   It swaps the header, footer and fonts and leaves the content alone. It skips pages that are already R4 and stops with a message if it can't find the old header or footer, so it is safe to run twice.
3. The blog index is unchanged: insert `<li><a class="card2" href="/blog/<slug>/"><h2>..</h2><p>..</p><p class="date"><time datetime="YYYY-MM-DD">..</time> · Read <span class="ar" aria-hidden="true">→</span></p></a></li>` at the top of `<ul class="plist">`. Add the sitemap url as before.

## Shop and templates
- Markup and ids are unchanged; the R4 look comes from `assets/site.css`. Keep using the same cards when you add products.

## Copy rules
FACTS only (true, no invented numbers, testimonials or team), Australian English, no em or en dashes, no hype words, sentence case headings. Run ig-human and the humanizer on any new copy.

## Scripts here
- `apply_shell.py`: puts the R4 header, footer and fonts on pages in the old layout.
- `new_pages.py`: builds `/trades/`, `/about/`, `/session/`, `/work/`. Edit the copy there and re-run it, or edit the pages directly (then stop using the script for that page).
- `build_home.py`: one-time build of `/index.html` from the approved R4 preview. `/index.html` is the source now.

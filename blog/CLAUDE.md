# blog: articles

Each post is `blog/<slug>/index.html`. `blog/index.html` lists them.

## Post pages
- R4 shell (`<meta name="automait-design" content="r4">`), body inside `<div class="prose">`, JSON-LD `BlogPosting` + `Organization`.
- Slugs are long, keyword style, mostly ending in `-australia`.

## Adding a post (from `_r4/README.md`)
1. Copy an existing post folder; replace title, meta, canonical, JSON-LD, hero and `.prose` body.
2. A draft in the old layout can be converted with `python3 _r4/apply_shell.py blog/<slug>/index.html`.
3. Add `<li><a class="card2" href="/blog/<slug>/">...</a></li>` at the top of `<ul class="plist">` in `blog/index.html`.
4. Add the URL to `/sitemap.xml`.

Copy rules in `_r4/README.md`: facts only, Australian English, no em or en dashes, sentence case headings.

# assets: shared styles, scripts and images

## Main files
- `site.css`: shared stylesheet for every page. It also restyles older class names (`.phero`, `.pc`, `.tp`, `.plist a.card2`, `.faq details`), per `_r4/README.md`.
- `r4/site.js`: shared header/menu, reveals and small effects on every page.
- `r4/home.css`, `r4/home.js`, `r4/world.js`: home page only (3D scene).
- `r4/book.js`: booking form on `/book/`, calls `/api/slots` and `/api/book` on the host in its `data-api` attribute.
- `r4/vendor/`: three.js, GSAP, Lenis, served from automait.au. `_r4/README.md` says do not edit the vendor files.
- `sheets/`, `xmas/`: product preview images used by `/shop/` and `/work/`.
- `work/`, `r4/img/`: screenshots for the `/work/` page.

## Conventions
- Pages link `site.css` and `r4/site.js` with a `?v=` cache tag. After changing either file, bump the tag in every page (`_r4/README.md`). Search for the current value first; it differs between the two files.
- Images are mostly `.webp`.

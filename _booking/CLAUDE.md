# _booking: booking backend

Cloudflare Pages project `automait-book` (see `README.md`). Not published by GitHub Pages. It powers https://automait.au/book/ (page `book/index.html`, script `assets/r4/book.js`).

## Files
- `functions/api/slots.js`: `GET /api/slots`, free start times from Google free/busy plus `lib/rules.js`.
- `functions/api/book.js`: `POST /api/book`, re-checks the slot and creates the calendar event.
- `functions/api/visit.js`: `POST /api/visit`, cookie-free visit pings from Site scout previews on `ss-<name>.pages.dev` (origins checked in the file).
- `lib/rules.js`: hours, call length, buffer, notice, blocked days. `lib/cal.js`: Google Calendar calls.
- `public/index.html`: redirect to https://automait.au/book/.

## Working here
- Secrets live in Cloudflare Pages env vars, never in git (README).
- Changes go live only by a manual `wrangler pages deploy` from the box (steps in README). Merging to `main` does not deploy this folder.

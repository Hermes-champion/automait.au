# Booking backend (automait-book.pages.dev)

Cloudflare Pages Functions that power https://automait.au/book/ (page: `book/index.html`, script: `assets/r4/book.js`).
- `GET /api/slots`: free start times, from the hello@automait.au calendar (Google free/busy) and the rules in `lib/rules.js`.
- `POST /api/book`: re-checks the time is still free, then creates the event with a Google Meet link (or the phone number) and Google emails the invite to the visitor.
- Only https://automait.au may call it. Spam guards: hidden field + minimum fill time.

Secrets (Cloudflare Pages, never in git): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, CAL_ID. Set by `connect-booking-calendar.py` (owner's laptop, one time).

Change hours, call length, notice or days off: edit `lib/rules.js`, then on the box copy `_booking/{functions,lib,public}` to `~/automait-booking` and run
`wrangler pages deploy public --project-name automait-book --branch main` (token: ~/site-scout/data/cloudflare.key, Pages edit).
To block time without a deploy: add a busy event to the hello@automait.au calendar.

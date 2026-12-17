# tools: free calculators

`tools/index.html` lists the tools; each tool is `tools/<name>/index.html`:
- `gst-calculator`
- `sole-trader-tax-calculator`
- `tradie-hourly-rate-calculator`
- `tradie-markup-margin-calculator`

Each page is self-contained: the calculator logic is an inline `<script>` in the page, plus the shared `/assets/r4/site.js`. No external libraries.

Some tool pages link to paid products (Stripe links), so check them when a product price or link changes. New tools also need an entry in `tools/index.html` and `/sitemap.xml`.

# shop: product catalogue page

`shop/index.html` is one page listing AUTOMAIT products.

- Product images come from `/assets/sheets/` and `/assets/xmas/`.
- Buy links go to Stripe payment links (`buy.stripe.com/...`) and Etsy listings (`etsy.com/listing/...`), written straight into the HTML.
- R4 shell; the look comes from `assets/site.css`. `_r4/README.md`: markup and ids are unchanged, keep using the same cards when you add products.
- Related pages: `/templates/` (detail for the template products), `/thanks/<product>/` (download page after purchase), `llms.txt` (product list with prices). If a price or link changes, check those too.

# templates: template products page

`templates/index.html` describes the paid templates (quote/invoice kit, tax set-aside tracker, 2027 planner and bundle). `img/` holds their preview images.

- Each product has an anchor id that other pages link to, for example `llms.txt` uses `/templates/#quote-kit`, `#tracker`, `#planner`. Keep ids stable.
- Buy buttons are Stripe payment links in the HTML. After payment the buyer lands on the matching `/thanks/<product>/` page.
- R4 shell and `assets/site.css`; `_r4/README.md` says keep the existing cards and ids when adding products.

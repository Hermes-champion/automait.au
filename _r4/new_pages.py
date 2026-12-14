"""Build the R4 pages that are new or rebuilt in Dec 2026: /trades/, /about/, /session/, /work/.
Copy is from FACTS.md and the 14 Dec site copy (humanised then). Shell (nav, footer, fonts) comes from apply_shell.py.
Re-runnable: python _r4/new_pages.py   (reads the old /work/ samples from git HEAD, so it needs the repo)."""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from apply_shell import nav, FOOTER, FONTS, CHAT, V, ROOT

SESSION = "mailto:hello@automait.au?subject=Free%20monthly%20AI%20session%20invite"
STRIPE = {"kit": "https://buy.stripe.com/4gM14n2N47aOa2L5Ap2B200", "quote": "https://buy.stripe.com/4gM3cvfzQ1Qu3En0g52B202",
          "tracker": "https://buy.stripe.com/aFa5kD73kan0b6Pd2R2B203", "planner": "https://buy.stripe.com/5kQcN5evM7aOdeXbYN2B204"}
ICONS = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.3 4.3L19 7.2"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-ext" viewBox="0 0 24 24"><path d="M8 16L16.5 7.5M9.5 7H17v7.5"/></symbol>
<symbol id="i-send" viewBox="0 0 24 24"><path d="M20.5 3.5L10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4 17-6.5z"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>
<symbol id="i-doc" viewBox="0 0 24 24"><path d="M7 3.5h6.5l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M13.5 3.5V8H18M8.5 13h7M8.5 16.5h5"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/></symbol>
</defs></svg>'''


def ico(name, cls="i"):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'


def ticks(items):
    return "".join(f"<li>{ico('check')}<span>{t}</span></li>" for t in items)


def crumbs(name, url):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://automait.au/"},
        {"@type": "ListItem", "position": 2, "name": name, "item": url}]}


def faq_ld(qas):
    strip = lambda t: re.sub(r"<[^>]+>", "", t)
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in qas]}


def faq_html(qas):
    return "".join(f'<details><summary>{q}<span class="pm" aria-hidden="true"></span></summary><div class="ans"><p>{a}</p></div></details>' for q, a in qas)


def final(h, p, ctas_extra, btn="Book a free chat", href=CHAT):
    return f'''<section class="r4-final" aria-labelledby="fin-h">
  <div class="w">
    <h2 class="r4-big" id="fin-h" data-blur>{h}</h2>
    <p class="r4-p">{p}</p>
    <div class="ctas"><a class="mg" data-magnetic href="{href}"><span class="mg-text"><span class="mg-text-in">{btn}</span></span></a>{ctas_extra}</div>
  </div>
</section>'''


def page(slug, current, title, desc, og_title, name, body, ld_more=()):
    url = f"https://automait.au/{slug}/"
    ld = {"@context": "https://schema.org", "@graph": [crumbs(name, url), *ld_more]}
    return f'''<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="automait-design" content="r4">
<script>document.documentElement.classList.add('js')</script>
{FONTS}
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0B0F17">
<meta property="og:type" content="website"><meta property="og:site_name" content="AUTOMAIT"><meta property="og:locale" content="en_AU">
<meta property="og:title" content="{og_title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">
<meta property="og:image" content="https://automait.au/img/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://automait.au/img/og.png">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/assets/site.css?v={V}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{ICONS}
{nav(current)}
<main id="main">
{body}
</main>
{FOOTER}
<script src="/assets/r4/site.js?v={V}" defer></script>
</body>
</html>
'''


# ───────────────────────── /trades/ ─────────────────────────
TRADES_FAQ = [
    ("How much does it cost?", "Websites start from A$500, including setup and connecting your domain. The AI enquiry responder starts from A$249, booking and follow-up from A$349 and the review engine from A$149. They're one-off prices. Your written, fixed quote names the outcome and the price, and you see it before you pay anything."),
    ("Are there ongoing costs?", "Our prices are one-off and there's no lock-in contract. Some features rely on third-party tools like SMS, booking or AI services, which charge their own fees that you pay directly. The quote lists each one up front."),
    ("Do I need new software?", "Usually not. We start from the tools you already use. If a feature needs something new, the quote names it and what it costs before you decide."),
    ("Will my customers know a reply is automatic?", "We recommend telling them. Replies are written in your business's voice, and hot leads still come straight to you."),
    ("What happens to my customers' data?", 'We only use it to provide the service you asked for. Our <a href="/privacy/">privacy policy</a> has the detail.'),
    ("What if I'd rather do it myself?", 'Grab the <a href="#kit">AI Front Desk Kit</a> for A$29. It has auto-reply templates, missed-call scripts, a quote follow-up and review requests. If it\'s not useful, email us within 14 days for a refund.'),
]


def note(color, icon, b, small, t):
    return f'<div class="r4-note"><span class="ap" style="--apc:{color}">{ico(icon)}</span><span><b>{b}</b>{small}</span><em>{t}</em></div>'


def svc(num, name, amt, unit, p, items, hot=False):
    return (f'<article class="r4-svc{" hot" if hot else ""}"><span class="num mono">{num}</span><h3>{name}</h3>'
            f'<p class="from">From, {unit}</p><p class="amt">{amt}</p><p>{p}</p><ul>{ticks(items)}</ul></article>')


def small_kit(name, amt, p, buy, details):
    return (f'<article class="r4-kit"><h3>{name}</h3><p class="amt">{amt}</p><p>{p}</p>'
            f'<div class="krow"><a class="btn btn-line btn-sm" href="{buy}" aria-label="Buy {name}, {amt}">Buy, {amt}</a><a class="more" href="{details}">Details <span class="ar" aria-hidden="true">&rarr;</span></a></div></article>')


trades_body = f'''<section class="phero dark r4-hero" aria-labelledby="h1">
  <div class="w">
    <div>
      <p class="kicker"><span class="dot" aria-hidden="true"></span>For trade and home service businesses</p>
      <h1 id="h1">You're on the tools. Your enquiries still need an answer.</h1>
      <p class="lede">Customers hear back while you're up a ladder or under a house. We set up instant replies in your voice, online booking and review requests. Hot leads still come straight to you.</p>
      <div class="cta-row"><a class="btn btn-go" href="{CHAT}">Book a free chat</a><a class="btn btn-line" href="#kit">Get the DIY kit, A$29</a></div>
    </div>
    <div class="r4-hero-vis">
      <div class="r4-phone" role="img" aria-label="Example: a phone lock screen showing a reply sent, a job booked, a quote followed up and a review request sent">
        <div class="scr">
          <i class="isl"></i>
          <div class="lk"><small>Tuesday</small><b>12:31</b></div>
          <div data-notes="700">
            {note("#3D8BFF", "send", "Reply sent to Sam", "Blocked drain, Coburg", "11:40")}
            {note("#F05A4E", "cal", "Booked: Thu 8am", "Sam, blocked drain", "11:46")}
            {note("#F2A23A", "doc", "Quote followed up", "Hot water service", "12:00")}
            {note("#21A366", "star", "Review request sent", "Friday's job, Brunswick", "12:30")}
          </div>
          <span class="ph-ex">Example</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sec-dark" aria-labelledby="wk-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="wk-h" data-blur>A normal week on the tools</h2></div>
    <ol class="r4-week">
      <li><time>Monday, 9:12am</time><p>Your phone rings while you're on a roof. They don't leave a voicemail.</p></li>
      <li><time>Tuesday, 11:40am</time><p>A web form enquiry lands. You read it at 7pm.</p></li>
      <li><time>Wednesday</time><p>You still haven't heard back on last week's quote, and you haven't had a minute to follow it up.</p></li>
      <li><time>Thursday, 5:30pm</time><p>A happy customer waves you off. Nobody asks them for a Google review.</p></li>
      <li><time>Sunday, 9pm</time><p>You're at the kitchen table typing up quotes and invoices.</p></li>
    </ol>
  </div>
</section>

<section class="r4-sec morning" aria-labelledby="fl-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="fl-h">From a new enquiry to a booked job</h2></div>
    <ol class="r4-flow">
      <li><div class="fh"><span><span class="ap" style="--apc:#5B6B8C">{ico("mail")}</span>9:12am</span><span class="ex-chip">Example</span></div><h3>A new enquiry lands while you're on site</h3><p class="msg">Hi, the drain in our laundry is blocked again. Can someone come out this week? Sam, Coburg</p></li>
      <li><div class="fh"><span><span class="ap" style="--apc:#3D8BFF">{ico("send")}</span>9:12am</span></div><h3>Instant reply sent</h3><p class="msg">Hi Sam, thanks for getting in touch. You can pick a time that suits here, or we'll call you back today.<small>In your voice, marked as automatic</small></p></li>
      <li><div class="fh"><span><span class="ap" style="--apc:#F2A23A">{ico("doc")}</span>Wednesday</span></div><h3>Quote followed up</h3><p class="msg">Just checking you got our quote for the hot water service. Happy to answer any questions.</p></li>
      <li><div class="fh"><span><span class="ap" style="--apc:#F05A4E">{ico("cal")}</span>Thursday</span></div><h3>Job booked</h3><p class="msg">Thu 8:00am, blocked drain in Coburg.<small>In the calendar you already use</small></p></li>
    </ol>
  </div>
</section>

<section class="r4-sec white" id="setups" aria-labelledby="su-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="su-h">What we set up for trades</h2><p class="r4-p">Pick one, or combine them. All one-off prices. Before you pay anything, you get a written, fixed quote that names the outcome and the price.</p></div>
    <div class="r4-board">
      {svc("01", "AI enquiry responder", "A$249", "one-off setup", "New enquiries get an instant reply written in your voice, so nobody's left waiting until you're off the tools.", ["Instant replies to new enquiries", "Written in your business's voice", "Hot leads passed straight to you"], hot=True)}
      {svc("02", "Booking and follow-up", "A$349", "one-off setup", "Customers book online into the calendar you already use, reminders go out on their own, and the quotes you've sent get followed up.", ["Online booking linked to your calendar", "Booking reminders", "Quote follow-ups"])}
      {svc("03", "Review engine", "A$149", "one-off setup", "Happy customers get asked for a Google review once the job's done. You don't have to remember to ask.", ["Google review requests for happy customers"])}
      {svc("04", "Website", "A$500", "one-off", "Customers can see what you do and where you work before they ring.", ["Setup included", "Your domain connected"])}
    </div>
    <p class="notice">Some features rely on third-party tools, for example SMS, booking or AI services, and they charge their own fees that you pay directly. Your quote lists every cost up front.</p>
    <div class="cta-row"><a class="btn btn-go" href="{CHAT}">Book a free chat</a></div>
  </div>
</section>

<section class="r4-sec morning" id="kit" aria-labelledby="kit-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="kit-h">Rather do it yourself?</h2><p class="r4-p">Download a kit today and set it up at your own pace. Each one is a single payment.</p></div>
    <div class="r4-kits">
      <article class="r4-kit main">
        <img class="cover" src="/img/kit-cover.webp" width="497" height="702" alt="Cover of the AI Front Desk Kit" loading="lazy" decoding="async">
        <div>
          <h3>AI Front Desk Kit</h3>
          <p class="amt">A$29</p>
          <ul>{ticks(["Enquiry auto-replies", "Missed-call text-back scripts", "A 3-step quote follow-up", "Review request templates", "10 AI prompts", "An Australian compliance checklist"])}</ul>
          <p class="meta">An 11-page PDF and an editable .docx, with a 14-day refund if it's not useful.</p>
          <a class="btn btn-go" href="{STRIPE["kit"]}" aria-label="Buy the AI Front Desk Kit, A$29">Buy the kit, A$29</a>
        </div>
      </article>
      {small_kit("Quote &amp; Invoice Kit", "A$14", "Quote, invoice and variation forms for the paperwork side of the job.", STRIPE["quote"], "/templates/#quote-kit")}
      {small_kit("Tax Set-Aside Tracker", "A$12", "A tracker for what to put aside for tax.", STRIPE["tracker"], "/templates/#tracker")}
      {small_kit("2027 Planner", "A$12", "Plan the year ahead with BAS dates already marked.", STRIPE["planner"], "/templates/#planner")}
    </div>
    <p class="fnote">Templates are general tools, and they aren't tax, legal or financial advice. <a href="/shop/">See everything in the shop</a></p>
  </div>
</section>

<section class="r4-sec morning pt0" aria-labelledby="mc-h">
  <div class="w">
    <div class="r4-soon">
      <div><p class="eyebrow">In the works</p><h2 id="mc-h">Missed calls, answered properly</h2><p>We're working on a service that makes sure missed calls get a proper response. It isn't ready yet. Ask us and we'll tell you when it is.</p></div>
      <a class="btn btn-go" href="mailto:hello@automait.au?subject=Missed-call%20response%3A%20let%20me%20know%20when%20it%27s%20ready">Tell me when it's ready</a>
    </div>
  </div>
</section>

<section class="faq-sec" id="faq" aria-labelledby="faq-h">
  <div class="w faq-grid">
    <div class="head"><h2 class="r4-big" id="faq-h">Questions tradies ask</h2></div>
    <div class="faq">{faq_html(TRADES_FAQ)}</div>
  </div>
</section>

{final("Tell us how the work comes in now.", "Book a free chat and tell us how enquiries reach you today. We'll write back with what we'd set up and a fixed quote that names the outcome and the price. You pay nothing before that.",
       f'<a class="tlink" href="{STRIPE["kit"]}">Or buy the AI Front Desk Kit, A$29</a><a class="tlink" href="mailto:hello@automait.au">hello@automait.au</a>')}'''

# ───────────────────────── /about/ ─────────────────────────
about_body = f'''<section class="phero dark r4-hero" aria-labelledby="h1">
  <div class="w">
    <div>
      <p class="kicker"><span class="dot" aria-hidden="true"></span>About</p>
      <h1 id="h1">Less manual admin, and AI used safely.</h1>
      <p class="lede">AUTOMAIT is a Melbourne business, started by a Chartered Accountant with a background in risk. We help owners get off the manual admin and use AI without risks they can't see.</p>
      <div class="cta-row"><a class="btn btn-go" href="{CHAT}">Book a free chat</a><a class="btn btn-line" href="/session/">Free AI session, coming soon</a></div>
    </div>
    <div class="r4-hero-vis">
      <ol class="r4-path" aria-label="The founder's path">
        <li><span>01</span><b>Numbers and risk</b></li>
        <li><span>02</span><b>Business</b></li>
        <li><span>03</span><b>Technology and AI</b></li>
        <li class="now"><span>04</span><b>AUTOMAIT</b></li>
      </ol>
    </div>
  </div>
</section>

<section class="sec-dark" aria-labelledby="why-h">
  <div class="w r4-letter-wrap">
    <article class="r4-letter">
      <h2 id="why-h">Why I started AUTOMAIT</h2>
      <p>I'm a Chartered Accountant with an MBA. My work has been in risk and business, and these days I build enterprise solutions.</p>
      <p>I'm passionate about how processes work, and most of all how a business runs: where the work comes in and where it gets stuck. Technology and AI have changed what's possible there, and it's the part of the job I enjoy most.</p>
      <p>Larger organisations often have people whose whole job is fixing processes. Most small businesses don't. There it's usually the owner, after hours, retyping details and chasing paperwork.</p>
      <p>That's the gap AUTOMAIT works on. AI can take a lot of that off them. My risk background also tells me how it goes wrong, usually with customer data or with output nobody checked, so I started AUTOMAIT to sell outcomes: owners off manual admin, and AI used safely.</p>
      <p>First we agree the outcome. Your written, fixed quote names it, with the price, before you pay anything, and we build from the tools you already use. Then we stay to coach your people. I own the business, and I'm accountable for every job.</p>
      <p class="sig">Founder, AUTOMAIT</p>
    </article>
  </div>
</section>

<section class="r4-sec morning" aria-labelledby="how-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="how-h">How we work</h2></div>
    <ol class="r4-steps">
      <li class="r4-step"><span class="r4-strip">Agree the outcome</span><p>We ask how your week runs, from the first enquiry to the last invoice, and agree what should change. It goes in your written, fixed quote.</p></li>
      <li class="r4-step"><span class="r4-strip">Tailor</span><p>We start from the tools you already use. If something needs a new tool, the quote names it and its cost first.</p></li>
      <li class="r4-step"><span class="r4-strip">Build</span><p>At the fixed price in your quote, with no lock-in contract.</p></li>
      <li class="r4-step"><span class="r4-strip">Train</span><p>Your people learn to use it safely, in person in Melbourne or online.</p></li>
      <li class="r4-step"><span class="r4-strip">Stay with you</span><p>Coaching carries on after launch.</p></li>
    </ol>
  </div>
</section>

<section class="r4-sec white" aria-labelledby="val-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="val-h">What we stand for</h2></div>
    <div class="r4-rows">
      <div class="r4-row"><span class="n mono">01</span><h3>Safety with AI</h3><p>Your customer data is only used to provide the service you asked for. Our <a href="/privacy/">privacy policy</a> has the detail. When a message is automatic, we recommend telling your customers.</p></div>
      <div class="r4-row"><span class="n mono">02</span><h3>Fixed quotes</h3><p>Every job starts with a written, fixed quote that names the outcome we're working towards and the price. You see it before you pay anything. If a job needs a new tool, the quote names that too, with its cost.</p></div>
      <div class="r4-row"><span class="n mono">03</span><h3>No lock-in</h3><p>There's no lock-in contract. Ongoing coaching is there if you want it.</p></div>
      <div class="r4-row"><span class="n mono">04</span><h3>Accountable</h3><p>The founder owns the business and is accountable for every job. <a href="/terms/">Australian Consumer Law guarantees</a> apply too.</p></div>
      <div class="r4-row"><span class="n mono">05</span><h3>Based in Melbourne</h3><p>A registered Australian business in Melbourne, Victoria, ABN 82 801 716 831. You can meet us in person around Melbourne, or we work with you online.</p></div>
    </div>
  </div>
</section>

{final("Where does the manual work pile up for you?", "Book a free chat and tell us about your week. We'll come back with the outcome we'd aim for, what we'd build and a fixed quote.",
       '<a class="tlink" href="/session/">Free monthly AI session, coming soon</a><a class="tlink" href="mailto:hello@automait.au">hello@automait.au</a>')}'''

# ───────────────────────── /session/ ─────────────────────────
session_body = f'''<section class="phero dark r4-hero" aria-labelledby="h1">
  <div class="w">
    <div>
      <p class="kicker"><span class="dot" aria-hidden="true"></span>Free AI session · Coming soon</p>
      <h1 id="h1">A free monthly session on using AI safely.</h1>
      <p class="lede">We're setting up a free monthly session so you can see where AI could save you time without putting customer data at risk. Register your interest and we'll send you an invite when the first date is set.</p>
      <div class="cta-row"><a class="btn btn-go" href="{SESSION}">Register your interest</a></div>
    </div>
    <div class="r4-hero-vis">
      <article class="r4-invite" aria-labelledby="inv-h">
        <div class="ih"><span>Invite</span><span>AUTOMAIT</span></div>
        <h2 id="inv-h">Free monthly AI session</h2>
        <dl>
          <div><dt>Date</dt><dd><span class="sr">Coming soon</span><span class="when" data-flap aria-hidden="true"><span class="flap">S</span><span class="flap">O</span><span class="flap">O</span><span class="flap">N</span></span></dd></div>
          <div><dt>Who it's for</dt><dd>Business owners, teams and anyone curious</dd></div>
          <div><dt>Cost</dt><dd>Free</dd></div>
          <div><dt>Format and location</dt><dd>Not set yet. We'll tell everyone who registers.</dd></div>
        </dl>
      </article>
    </div>
  </div>
</section>

<section class="r4-sec morning" aria-labelledby="what-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="what-h">What it is</h2><p class="r4-p">A free community session, once a month, on learning AI and using it safely. We want you to walk out able to spot where AI could help your business, and to try it without putting customer details at risk. Bring your questions.</p></div>
    <p class="eyebrow" id="who-h">Who it's for</p>
    <ul class="r4-chips3" aria-labelledby="who-h">
      <li><span>01</span>Business owners wondering where AI fits</li>
      <li><span>02</span>Teams who use AI at work, or are about to</li>
      <li><span>03</span>Anyone who's curious</li>
    </ul>
  </div>
</section>

<section class="r4-sec white" aria-labelledby="cover-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="cover-h">What we plan to cover</h2></div>
    <div class="r4-rows">
      <div class="r4-row"><span class="n mono">01</span><h3>What AI can and can't do for a small business</h3><p>Where it fits in a working week, and where it doesn't.</p></div>
      <div class="r4-row"><span class="n mono">02</span><h3>Using it safely with customer data and privacy</h3><p>Including what not to paste into an AI tool: customer names, phone numbers and addresses.</p></div>
      <div class="r4-row"><span class="n mono">03</span><h3>Plain-English demos</h3><p>Like an AI-drafted reply to a common customer email, which you read before it's sent.</p></div>
      <div class="r4-row"><span class="n mono">04</span><h3>Open Q&amp;A</h3><p>Bring the questions you've been meaning to ask.</p></div>
    </div>
  </div>
</section>

<section class="sec-dark" aria-labelledby="whyd-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="whyd-h" data-blur>Why we're doing it</h2>
      <p class="r4-p">Lots of people want to use AI and worry about getting it wrong, because customer details and privacy are involved and a mistake with either is hard to take back.</p>
      <p class="r4-p">Our founder is a Chartered Accountant whose background is in risk, and safety comes first in how we use AI. We're based in Melbourne, and the session is open to anyone who wants to learn, whether or not they ever work with us.</p>
    </div>
  </div>
</section>

{final("Want an invite?", "Register your interest and we'll email you when the first date is set.", '<a class="tlink" href="mailto:hello@automait.au">hello@automait.au</a>', btn="Register your interest", href=SESSION)}'''


# ───────────────────────── /work/ ─────────────────────────
def old_samples():
    """The 8 work samples, text and file links exactly as on the live /work/ page, in R4 card markup."""
    old = subprocess.run(["git", "show", "HEAD:work/index.html"], capture_output=True, cwd=ROOT).stdout.decode("utf-8")
    arts = re.findall(r'<article class="card">.*?</article>', old, re.S)
    assert len(arts) == 8, len(arts)
    out = []
    for a in arts:
        a = re.sub(r"<svg[^>]*>.*?</svg>", "", a, flags=re.S)
        a = a.replace('<article class="card">', '<article class="r4-sample">').replace('<span class="tag">', '<span class="tagc">')
        out.append(re.sub(r"\n\s+", "\n", a).strip())
    return "\n".join(out)


def case(id_, theme, flip, kind, name, summary, does, built, link, host, shot):
    return f'''<section class="r4-case {theme}{" flip" if flip else ""}" id="{id_}" aria-labelledby="{id_}-h">
  <div class="w">
    <div class="r4-case-txt">
      <p class="eyebrow">{kind}</p>
      <h2 id="{id_}-h">{name}</h2>
      <p>{summary}</p>
      <h3>{does[0]}</h3>
      <p>{does[1]}</p>
      <h3>{built[0]}</h3>
      <ul class="r4-built">{"".join(f"<li>{ico('check')}{b}</li>" for b in built[1])}</ul>
      <a class="tlink" href="{link}"{' rel="noopener"' if link.startswith("http") else ""}>{host} {ico("ext" if link.startswith("http") else "arrow")}</a>
    </div>
    {shot}
  </div>
</section>'''


def browser_shot(name, host, w, h, alt):
    return f'''<div class="r4-shot">
      <div class="r4-browser"><div class="bb" aria-hidden="true"><i></i><i></i><i></i><span>{host}</span></div><img src="/assets/work/{name}-1440.webp" srcset="/assets/work/{name}-720.webp 720w, /assets/work/{name}-1440.webp 1440w" sizes="(min-width: 1000px) 680px, 92vw" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async"></div>
      <div class="pm"><img src="/assets/work/{name}-200.webp" srcset="/assets/work/{name}-200.webp 200w, /assets/work/{name}-390.webp 390w" sizes="150px" width="200" height="433" alt="{name.replace("willbuddy", "Will Buddy").replace("preheat", "Preheat")} on a phone" loading="lazy" decoding="async"></div>
    </div>'''


SHOP_IMGS = ["tradie-admin-bundle", "job-tracker-crm", "client-invoice-tracker", "bas-gst-bookkeeping", "salon-forms-pack", "cafe-supplier-order-stocktake"]
shop_shot = ('<div class="r4-shot"><div class="r4-browser"><div class="bb" aria-hidden="true"><i></i><i></i><i></i><span>automait.au/shop</span></div><div class="r4-shopgrid">'
             + "".join(f'<img src="/assets/sheets/{n}.webp" width="800" height="600" alt="" loading="lazy" decoding="async">' for n in SHOP_IMGS)
             + '</div></div></div>')

work_body = f'''<section class="phero dark r4-hero" aria-labelledby="h1">
  <div class="w">
    <div>
      <p class="kicker"><span class="dot" aria-hidden="true"></span>Our work</p>
      <h1 id="h1">Things we've built, live today.</h1>
      <p class="lede">Preheat warms up new accounts from your desktop. Will Buddy lets Australians draft a will for their state and read it before paying. For your business, we agree the outcome first, and your fixed quote names it with the price.</p>
      <div class="cta-row"><a class="btn btn-go" href="#preheat">See Preheat</a><a class="btn btn-line" href="#samples">Open the samples</a></div>
    </div>
    <div class="r4-hero-vis r4-pair" aria-hidden="true">
      <img class="p1" src="/assets/work/preheat-390.webp" width="390" height="844" alt="" decoding="async" data-lean>
      <img class="p2" src="/assets/work/willbuddy-390.webp" width="390" height="844" alt="" decoding="async" data-lean>
    </div>
  </div>
</section>

{case("preheat", "sec-dark", False, "Desktop app and sales site", "Preheat",
      "A desktop app that warms up new TikTok, Instagram and YouTube accounts on a spare Android phone. We built the app and the site that sells it.",
      ("What it does for its users", "You pay at checkout, get a licence key and start warming up new accounts on a spare Android phone, all run from your desktop. Updates install themselves."),
      ("What we built", ["The desktop app", "The sales site", "Checkout", "Licence keys", "Updates that install themselves"]),
      "https://getpreheat.com", "Visit getpreheat.com", browser_shot("preheat", "getpreheat.com", 1440, 900, "The getpreheat.com home page in a desktop browser"))}

{case("willbuddy", "r4-sec morning", True, "Web app", "Will Buddy",
      "Online wills for Australians, where AI drafts your will for your state. It's free to draft and read, then A$39 a year.",
      ("What it does for its users", "If you're in Australia, you can draft a will for your state online and read every word of it before you pay a cent."),
      ("What we built", ["The web app", "AI drafting for your state", "The content engine"]),
      "https://willbuddy.com.au", "Visit willbuddy.com.au", browser_shot("willbuddy", "willbuddy.com.au", 1440, 832, "The willbuddy.com.au home page in a desktop browser"))}

{case("shops", "r4-sec white", False, "Our own businesses", "Our own online shops",
      "Kits and templates for Australian small businesses. We run the shops day to day with AI agents.",
      ("What the agents do", "Product research, listings, quality checks and reporting."),
      ("What we built", ["The kits and templates", "The shop pages"]),
      "/shop/", "Visit the shop", shop_shot)}

<section class="r4-sec white pt0" aria-labelledby="next-h">
  <div class="w">
    <div class="r4-next">
      <div><p class="eyebrow">Next project</p><h2 id="next-h">Your business next</h2><p>Tell us about the manual work in your week. We'll write back with what we'd build, and a fixed quote that names the outcome and the price.</p></div>
      <a class="btn btn-go" href="{CHAT}">Book a free chat</a>
    </div>
  </div>
</section>

<section class="r4-sec morning" id="samples" aria-labelledby="sm-h">
  <div class="w">
    <div class="head"><h2 class="r4-big" id="sm-h">Samples you can open</h2><p class="r4-p">8 samples: spreadsheets, a dashboard and written copy. We made up every brand, product and figure in them, and each file says so. Open the spreadsheets and check the formulas yourself.</p></div>
    <div class="r4-samples">
{old_samples()}
    </div>
  </div>
</section>

{final("What would you take off your plate first?", "Tell us what eats your week and we'll show you what we'd build.", '<a class="tlink" href="mailto:hello@automait.au">hello@automait.au</a>')}'''

PAGES = [
    ("trades", "/trades/", "Enquiry replies, booking and reviews for trade businesses | AUTOMAIT",
     "Instant enquiry replies in your voice from A$249, booking and follow-up from A$349, a review engine from A$149 and websites from A$500. One-off prices and a written, fixed quote first. Or the A$29 DIY kit.",
     "You're on the tools. Your enquiries still need an answer.", "Trade businesses", trades_body, [faq_ld(TRADES_FAQ)]),
    ("about", "/about/", "About AUTOMAIT: less manual admin, and AI used safely | Melbourne",
     "AUTOMAIT is a Melbourne business started by a Chartered Accountant with a background in risk. We help owners get off the manual admin and use AI safely. Written, fixed quotes and no lock-in contract.",
     "Less manual admin, and AI used safely.", "About", about_body,
     [{"@type": "AboutPage", "url": "https://automait.au/about/", "about": {"@id": "https://automait.au/#org"}}]),
    ("session", "", "Free monthly AI session for business owners and teams, coming soon | AUTOMAIT",
     "A free monthly community session on learning AI and using it safely: what AI can and can't do for a small business, customer data and privacy, plain-English demos and open Q&A. Coming soon.",
     "A free monthly session on using AI safely.", "Free AI session", session_body, []),
    ("work", "/work/", "Our work: Preheat, Will Buddy, our own shops and work samples | AUTOMAIT",
     "Things we've built that are live today: Preheat and Will Buddy, plus our own online shops, run day to day with AI agents. And 8 work samples you can open and check.",
     "Things we've built, live today.", "Our work", work_body, []),
]

if __name__ == "__main__":
    for slug, current, title, desc, og, name, body, more in PAGES:
        d = os.path.join(ROOT, slug)
        os.makedirs(d, exist_ok=True)
        html = page(slug, current, title, desc, og, name, body, more)
        assert "—" not in html and "–" not in html, f"dash in {slug}"
        open(os.path.join(d, "index.html"), "w", encoding="utf-8", newline="\n").write(html)
        print("wrote", slug, len(html))

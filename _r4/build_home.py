"""One-time build (14 Dec 2026): turn the approved R4 preview home into the production /index.html.
From now on /index.html itself is the source. Kept for the record. Usage: python _r4/build_home.py <preview index.html>"""
import re, json, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]
s = open(src, encoding='utf-8').read()
def one(pat, rep, flags=re.S, n=1):
    global s
    s2, c = re.subn(pat, rep, s, flags=flags)
    assert c == n, (pat[:60], c)
    s = s2
V = 'r4-2'
one(r'<!doctype html>\n<!--.*?-->\n', '<!doctype html>\n<!-- AUTOMAIT home (R4, Dec 2026). One night at a small business desk, sorted by morning. Notes: _r4/ in the repo. -->\n')
FAQ = [("What does it cost?", "Every job starts with a written, fixed quote that names the outcome and the price, before anything is paid. The first chat is free."),
       ("Is there a lock-in contract?", "No, there's no lock-in contract."),
       ("Will I need new software?", "We start from the tools you already use. If something needs a new tool, the quote names it and its cost first."),
       ("What happens to my customer data?", "It's only used to provide the service you asked for. Our privacy policy has the detail."),
       ("Who will I deal with?", "Someone in Melbourne. The founder is a Chartered Accountant with an MBA, owns the business and is accountable for every job.")]
ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "Organization", "@id": "https://automait.au/#org", "name": "AUTOMAIT", "url": "https://automait.au/", "email": "hello@automait.au", "taxID": "ABN 82 801 716 831",
     "address": {"@type": "PostalAddress", "addressLocality": "Melbourne", "addressRegion": "VIC", "addressCountry": "AU"}, "logo": "https://automait.au/img/logo.png"},
    {"@type": "WebSite", "@id": "https://automait.au/#site", "url": "https://automait.au/", "name": "AUTOMAIT", "publisher": {"@id": "https://automait.au/#org"}, "inLanguage": "en-AU"},
    {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}
one(r'<meta name="robots" content="noindex">\n<meta name="theme-color" content="#0B0F17">\n',
    '<meta name="automait-design" content="r4">\n<link rel="canonical" href="https://automait.au/">\n<meta name="theme-color" content="#0B0F17">\n')
one(r'<meta property="og:description" content="[^"]*">\n', lambda m: m.group(0) + (
    '<meta property="og:url" content="https://automait.au/">\n<meta property="og:image" content="https://automait.au/img/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n'
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Sunday night\'s admin, sorted by Monday."><meta name="twitter:description" content="We look at how your business runs, then build the tools that take the manual work off you. The first chat is free."><meta name="twitter:image" content="https://automait.au/img/og.png">\n'))
one(r'<link rel="icon" href="data:image/svg\+xml[^"]*">\n', '<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n')
one(r'<link rel="preconnect" href="https://cdn\.jsdelivr\.net" crossorigin>\n<link rel="preconnect" href="https://cdnjs\.cloudflare\.com" crossorigin>\n', '')
one(r'<link rel="stylesheet" href="r4\.css\?v=1">', f'<link rel="stylesheet" href="/assets/r4/home.css?v={V}">')
one(r'shared by r4\.js and world\.js', 'shared by home.js and world.js')
one(r'\(function\(\)\{\n  var d=document', "(function(){\n  var R={'#kit':'/trades/#kit','#services':'/trades/#setups','#shop':'/shop/','#templates':'/templates/'}, h=location.hash; if (R[h]) { location.replace(R[h]); return; }\n  var d=document")
one(r'<script type="importmap">.*?</script>', '<script type="importmap">\n{ "imports": {\n  "three": "/assets/r4/vendor/three/three.module.js",\n  "three/addons/": "/assets/r4/vendor/three/addons/"\n} }\n</script>')
one(r'</head>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n</head>', flags=0)
s = s.replace('href="./"', 'href="/"')
s = re.sub(r'(href|src)="\.\./site/([a-z/-]*)"', r'\1="/\2"', s)
s = s.replace('src="img/', 'src="/assets/r4/img/').replace('src="../assets/sheets/', 'src="/assets/sheets/')
assert '../' not in s, re.findall(r'.{30}\.\./.{30}', s)[:5]
one(r'<span>AUTOMAIT is not registered for GST, so no GST is charged\.</span>',
    "<span>AUTOMAIT is not registered for GST and doesn't charge GST. On Etsy, buyers in Australia pay 10% GST on top of the listing price, which Etsy adds and collects. Buyers elsewhere may pay their local tax.</span>")
one(r'<a href="/work/">Our work</a><a href="/trades/">Trade businesses</a><a href="/about/">About</a><a href="/session/">Free AI session</a><a href="/shop/">Shop</a><a href="/blog/">Blog</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>',
    '<a href="/work/">Our work</a><a href="/trades/">Trade businesses</a><a href="/about/">About</a><a href="/session/">Free AI session</a><a href="/shop/">Shop</a><a href="/templates/">Templates</a><a href="/tools/">Free calculators</a><a href="/blog/">Blog</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>')
libs = ''.join(f'<script src="/assets/r4/vendor/{p}" defer></script>\n' for p in ['gsap/gsap.min.js', 'gsap/ScrollTrigger.min.js', 'gsap/SplitText.min.js', 'gsap/ScrambleTextPlugin.min.js', 'lenis/lenis.min.js'])
one(r'<script src="https://cdnjs\.cloudflare\.com/ajax/libs/gsap/3\.15\.1/gsap\.min\.js" defer></script>\n.*?<script type="module" src="world\.js\?v=1"></script>',
    libs + f'<script src="/assets/r4/home.js?v={V}" defer></script>\n<script type="module" src="/assets/r4/world.js?v={V}"></script>')
for bad in ['cdnjs', 'jsdelivr', 'noindex', 'r4.css', 'r4.js']:
    assert bad not in s, bad
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(s)
print('home written', len(s))

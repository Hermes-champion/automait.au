"""Put the R4 shell (fonts, nav, menu, footer, script) on existing automait.au pages. Re-runnable.

Keeps every page's own content, ids, links, prices, JSON-LD and meta. Swaps only:
  - the Bricolage font link -> Anybody / Schibsted Grotesk / Martian Mono
  - <header class="top dark">...</header> -> the R4 floating nav + phone menu
  - <footer class="dark">...</footer> -> the R4 footer (legal lines kept)
  - the striped .tape strip under heroes (R4 heroes carry their own dawn seam)
  - privacy/terms: their standalone <style> -> /assets/site.css, content into an R4 hero + .prose
and adds /assets/r4/site.js. Pages already done carry <meta name="automait-design" content="r4">.

Usage: python _r4/apply_shell.py [file ...]   (no args = every page except the ones in SKIP)
"""
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = "r4-2"
SKIP = {"index.html", "work/index.html", "trades/index.html", "about/index.html", "session/index.html",
        "google8b47bb2eccb34e3b.html", "oauth/etsy/index.html"}
SKIP_DIRS = ("d/", "_r4/", ".git/")

CHAT = ("mailto:hello@automait.au?subject=Free%20chat&amp;body=Business%20name%3A%0AWhat%20you%20do%3A%0A"
        "What%20manual%20work%20takes%20up%20your%20week%3A%0A")
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,300..900'
         '&amp;family=Schibsted+Grotesk:ital,wght@0,400..800;1,400..600&amp;family=Martian+Mono:wdth,wght@75..112.5,400..700&amp;display=swap">')
SPRITE = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="r4mark" viewBox="0 0 32 20">'
          '<path d="M1 12c3-9 5 6 8-2s4-7 6 0 3 2 4 0H31" fill="none" stroke="currentColor" stroke-width="2.6" '
          'stroke-linecap="round" stroke-linejoin="round"/></symbol></svg>')
LINKS = [("/work/", "Our work"), ("/trades/", "Trade businesses"), ("/about/", "About"), ("/shop/", "Shop"), ("/blog/", "Blog")]


def nav(current):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{t}</a>' for h, t in LINKS)
    menu = "".join(f'<a href="{h}">{t}</a>' for h, t in LINKS)
    return (f'{SPRITE}\n<header class="r4n" data-theme="dark">\n  <nav class="r4n-in" aria-label="Main">\n'
            f'    <a class="r4n-logo" href="/" aria-label="AUTOMAIT home"><img class="mk" src="/favicon.svg" width="30" height="30" alt=""><span>AUTOM<b>AI</b>T</span></a>\n'
            f'    <div class="r4n-links">{links}</div>\n'
            f'    <a class="btn btn-go r4n-cta" href="{CHAT}">Book a free chat</a>\n'
            f'    <button class="r4n-menu" type="button" aria-expanded="false" aria-controls="r4menu" aria-label="Menu"><i></i><i></i></button>\n'
            f'  </nav>\n</header>\n<div class="r4n-sheet" id="r4menu">{menu}<a class="btn btn-go" href="{CHAT}">Book a free chat</a></div>')


FOOTER = f'''<footer class="r4f">
  <div class="w">
    <div class="r4f-top"><a class="r4n-logo" href="/" aria-label="AUTOMAIT home"><img class="mk" src="/favicon.svg" width="30" height="30" alt=""><span>AUTOM<b>AI</b>T</span></a><a class="r4f-mail" href="mailto:hello@automait.au">hello@automait.au</a></div>
    <div class="r4f-cols">
      <nav aria-label="AUTOMAIT"><b>AUTOMAIT</b><a href="/work/">Our work</a><a href="/trades/">Trade businesses</a><a href="/about/">About</a><a href="/session/">Free AI session</a><a href="/blog/">Blog</a></nav>
      <nav aria-label="Shop"><b>Shop</b><a href="/shop/">Everything we sell</a><a href="/templates/">Templates</a><a href="/skills/">AI Operator Pack</a><a href="/tools/">Free calculators</a></nav>
      <nav aria-label="Legal"><b>Legal</b><a href="/terms/">Terms of sale</a><a href="/privacy/">Privacy policy</a><a href="/skills/licence/">Pack licence</a></nav>
    </div>
    <p class="r4f-legal">AUTOMAIT · ABN 82 801 716 831 · Melbourne, Victoria</p>
    <p class="r4f-legal">AUTOMAIT is not registered for GST and doesn't charge GST. On Etsy, buyers in Australia pay 10% GST on top of the listing price, which Etsy adds and collects. Buyers elsewhere may pay their local tax.</p>
  </div>
</footer>'''


def current_for(rel):
    for h, _ in LINKS:
        if rel.startswith(h.strip("/") + "/"):
            return h
    return ""


def one(s, pat, repl, label, flags=re.S, required=True):
    out, n = re.subn(pat, repl, s, count=1, flags=flags)
    if n != 1 and required:
        raise SystemExit(f"[{label}] expected 1 match, got {n}")
    return out


def legal_to_r4(s):
    """privacy/terms: <main><div class="w"><h1>..</h1><p class="updated">..</p> rest </div></main> -> R4 hero + prose."""
    m = re.search(r'<main id="main">\s*<div class="w">\s*<h1>(.*?)</h1>\s*<p class="updated">(.*?)</p>(.*?)</div>\s*</main>', s, re.S)
    if not m:
        raise SystemExit("[legal] layout not found")
    h1, upd, rest = m.group(1), m.group(2), m.group(3)
    new = (f'<main id="main">\n<section class="phero dark sm"><div class="w"><p class="kicker"><span class="dot"></span>Legal</p>'
           f'<h1>{h1}</h1><p class="lede updated">{upd}</p></div></section>\n'
           f'<section><div class="w"><div class="prose">{rest}</div></div></section>\n</main>')
    return s[:m.start()] + new + s[m.end():]


def apply(path):
    rel = os.path.relpath(path, ROOT).replace("\\", "/")
    s = open(path, encoding="utf-8").read()
    if 'name="automait-design" content="r4"' in s:
        return f"skip (already R4) {rel}"
    # head
    s = re.sub(r'<link[^>]*fonts\.googleapis\.com/css2\?family=Bricolage[^>]*>\s*', '', s)
    s = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\s*', '', s)
    standalone = '/assets/site.css' not in s
    if standalone:  # privacy, terms: drop the page's own design system
        s = one(s, r'<style>.*?</style>\s*', '', 'standalone-style')
        s = one(s, r'</head>', f'<link rel="stylesheet" href="/assets/site.css?v={V}">\n</head>', 'head-css', flags=0)
    else:
        s = s.replace('href="/assets/site.css"', f'href="/assets/site.css?v={V}"', 1)
    s = one(s, r'</title>', '</title>\n<meta name="automait-design" content="r4">\n<script>document.documentElement.classList.add(\'js\')</script>\n' + FONTS, 'title', flags=0)
    s = re.sub(r'<meta name="theme-color" content="[^"]*">', '<meta name="theme-color" content="#0B0F17">', s)
    # header, tape, footer
    s = one(s, r'<header class="top dark">.*?</header>', lambda m: nav(current_for(rel)), 'header')
    s = s.replace('<div class="tape" aria-hidden="true"></div>\n', '').replace('<div class="tape" aria-hidden="true"></div>', '')
    s = one(s, r'<footer class="dark">.*?</footer>', lambda m: FOOTER, 'footer')
    if standalone:
        s = legal_to_r4(s)
    s = one(s, r'</body>', f'<script src="/assets/r4/site.js?v={V}" defer></script>\n</body>', 'body', flags=0)
    open(path, "w", encoding="utf-8", newline="\n").write(s)
    return f"ok {rel}"


def main(args):
    files = args or [p for p in glob.glob(os.path.join(ROOT, "**", "*.html"), recursive=True)]
    for p in sorted(files):
        rel = os.path.relpath(p, ROOT).replace("\\", "/")
        if rel in SKIP or rel.startswith(SKIP_DIRS):
            continue
        print(apply(p))


if __name__ == "__main__":
    main(sys.argv[1:])

"""The app's source: src/training-log.html is the page (head and markup) and names the rest in load order:
css/*.css (the styles), i18n/i18n-data.js (the translations, written by tools/i18n_build.py) and js/*.js (the app).
The js files run as one script: build.py puts them one after the other in app.js, so a function or `let` in one file
is seen by all the others, and the order of the <script src> tags in training-log.html is the order they run in.

assemble() gives the page as one file, the way it was before the split (and the way build.py and the tools read it).
Find the source of a line of app.js (error reports say "app.js:<line>"):  py src/appsource.py 4521
"""
import pathlib, re, sys

SRC = pathlib.Path(__file__).resolve().parent
PAGE = SRC / "training-log.html"
CSS_TAG = re.compile(r'^<link rel="stylesheet" href="(css/[^"]+)">\n', re.M)
JS_TAG = re.compile(r'^<script src="(js/[^"]+)"></script>\n', re.M)
I18N_TAG = '<script src="i18n/i18n-data.js"></script>\n'

def read(rel, page=PAGE):
    return (pathlib.Path(page).parent / rel).read_text(encoding="utf-8")

def files(kind, page=PAGE):
    """The css or js files the page names, in order."""
    text = pathlib.Path(page).read_text(encoding="utf-8")
    return (CSS_TAG if kind == "css" else JS_TAG).findall(text)

def _inline(text, tag, before, after, page):
    found = list(tag.finditer(text))
    if not found: return text
    a, b = found[0].start(), found[-1].end()
    assert text[a:b] == "".join(m.group(0) for m in found), "keep the " + before + " tags together"
    return text[:a] + before + "".join(read(m.group(1), page) for m in found) + after + text[b:]

def app_js(page=PAGE):
    """The app's script, as build.py writes it to app.js."""
    return "".join(read(f, page) for f in files("js", page))

def assemble(page=PAGE):
    """training-log.html with its styles, translations and script inline: one page, as before the split."""
    text = pathlib.Path(page).read_text(encoding="utf-8")
    text = _inline(text, CSS_TAG, "<style>\n", "</style>\n", page)
    if I18N_TAG in text:
        data = read("i18n/i18n-data.js", page)
        text = text.replace(I18N_TAG, '<script id="i18n-data">' + data[:-1 if data.endswith("\n") else None] + "</script>\n")
    return _inline(text, JS_TAG, "<script>\n", "</script>\n", page)

def where(line, page=PAGE):
    """File and line in js/ for line `line` (counted from 1) of app.js."""
    n = line
    for f in files("js", page):
        k = read(f, page).count("\n")
        if n <= k: return f"{f}:{n}"
        n -= k
    return None

if __name__ == "__main__":
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    for a in sys.argv[1:]: print(a, "->", where(int(a.rsplit(":", 1)[-1])))

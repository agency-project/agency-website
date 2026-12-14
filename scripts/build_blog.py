"""Build a blog post page from its Markdown source.

Usage: uv run --no-project --with markdown --with beautifulsoup4 python -I build.py post.md post.html
       (add "--site News 2026-12-13 /blog/figures" for an agency-website page)
       build.py --index blog/index.md blog/index.html   builds the blog's front page (format: see blog/index.md)

Markdown conventions it understands:
  - A table before the first "##" heading becomes the row of big-number tiles.
  - A paragraph holding only an image becomes a figure card; an all-italic paragraph right after it is its caption.
  - "**Table N.** title" followed by a table becomes a table card; an all-italic paragraph after the table is its note.
  - A paragraph starting with **Observation.** (and a following **Takeaway.**) becomes a callout.
  - An all-italic paragraph right after a "###" heading becomes a small grey line under that heading.
  - "{: .class }" on the line after a paragraph sets its class (lead, by, aff, links).
"""
import html
import re
import sys

import markdown
from bs4 import BeautifulSoup, NavigableString, Tag

CSS = r"""
:root{color-scheme:light dark;
--bg:light-dark(#f9f9f7,#0f0f0e);--ink:light-dark(#111110,#f2f2ee);--ink2:light-dark(#46453f,#c9c8bf);--mut:light-dark(#6b6962,#9d9b92);
--grid:light-dark(#e4e3dc,#2a2a27);--line:light-dark(#cbc9c0,#45453f);--card:light-dark(#ffffff,#181816);--soft:light-dark(#f1f0eb,#22221f);
--blue:light-dark(#1f6fd1,#5a9cf0)}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:24px}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}
a{color:var(--blue);text-underline-offset:2px}
main{padding:0 max(5vw,18px) 72px}
.col{max-width:720px;margin:0 auto}
.wide{width:min(900px,calc(100vw - 2*max(5vw,18px)));position:relative;left:50%;transform:translateX(-50%);margin:26px 0 30px}
h1{font-size:clamp(34px,5vw,48px);line-height:1.08;letter-spacing:-.02em;text-wrap:balance;margin:64px 0 18px;font-weight:780}
h2{font-size:28px;line-height:1.2;margin:64px 0 14px;font-weight:740;padding-bottom:10px;border-bottom:1px solid var(--grid);text-wrap:balance}
h3{font-size:21px;line-height:1.3;margin:44px 0 8px;font-weight:720;text-wrap:balance}
p{margin:0 0 16px}
.by{color:var(--ink2);font-size:16px;margin:0 0 4px}.aff{color:var(--mut);font-size:15px;margin:0 0 20px}
.links{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 30px}
.links a{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border:1px solid var(--line);border-radius:999px;color:var(--ink);text-decoration:none;font-size:15px;font-weight:600;background:var(--card)}
.lead{font-size:20px;line-height:1.6}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--grid);border:1px solid var(--grid);border-radius:12px;overflow:hidden;margin:26px 0 24px}
.kpi{background:var(--card);padding:16px 18px}.kpi b{display:block;font-size:clamp(28px,4.5vw,38px);line-height:1.1;font-variant-numeric:tabular-nums}.kpi span{display:block;margin-top:4px;font-size:15px;line-height:1.4;color:var(--ink2)}
.toc{display:flex;gap:6px 20px;flex-wrap:wrap;font-size:15px;margin:8px 0 0;padding:12px 0;border-block:1px solid var(--grid)}
.toc a{color:var(--ink2);text-decoration:none}
ul,ol{padding-left:24px;margin:0 0 16px}li{margin:6px 0}
code{font:15px/1.4 ui-monospace,"SF Mono",Menlo,Consolas,monospace;background:var(--soft);padding:1px 5px;border-radius:4px;overflow-wrap:anywhere}
pre{overflow-x:auto;background:var(--card);border:1px solid var(--grid);border-radius:10px;padding:16px 18px;font:14px/1.6 ui-monospace,"SF Mono",Menlo,Consolas,monospace;margin:0}
pre code{background:none;padding:0;font:inherit;overflow-wrap:normal}
.eq{font:18px/1.4 ui-monospace,"SF Mono",Menlo,monospace;text-align:center;padding:14px;margin:6px 0 18px;background:var(--soft);border-radius:10px;overflow-x:auto}
.eq i{font-style:normal;color:var(--mut);font-size:14px}
figure{margin:0}
blockquote{margin:0 0 18px;padding:14px 20px 6px;background:var(--soft);border:1px solid var(--grid);border-radius:12px;font-size:16.5px}blockquote p{margin:0 0 8px}
.card{background:var(--card);border:1px solid var(--grid);border-radius:14px;padding:20px clamp(14px,2.6vw,26px) 16px}
.ftitle{font-weight:720;font-size:17px;margin:0 0 12px}
.tag{display:inline-block;font-size:13px;font-weight:750;color:#1f6fd1;background:#e8f0fb;border-radius:5px;padding:1px 7px;margin-right:9px;vertical-align:1px}
figcaption{font-size:15.5px;color:var(--ink2);margin:12px 4px 0;line-height:1.55}
figcaption b{color:var(--ink)}
.pcard{position:relative;background:#fff;border:1px solid var(--grid);border-radius:14px;padding:44px clamp(10px,2vw,22px) 14px}
.pcard .tag{position:absolute;top:14px;left:16px}
.pfig{display:block;width:100%;height:auto}.pzoom{display:block;cursor:zoom-in}
.scroll{overflow-x:auto}
.dt{border-collapse:collapse;width:100%;font-size:15.5px;font-variant-numeric:tabular-nums}
.dt th,.dt td{padding:9px 10px;border-bottom:1px solid var(--grid);text-align:left;vertical-align:top;line-height:1.45}
.dt thead th{font-size:14px;color:var(--ink2);font-weight:700;border-bottom:1.5px solid var(--line)}
.dt .n{text-align:right;white-space:nowrap}
.dt td:first-child{font-weight:600}
.note{font-size:14px;color:var(--mut);margin:10px 0 0}
.ot{display:grid;gap:10px;margin:0 0 18px}
.ot p{margin:0;padding:12px 16px;border-radius:10px;background:var(--card);border:1px solid var(--grid);border-left:4px solid var(--line);font-size:17px;line-height:1.6}
.ot p.take{border-left-color:var(--blue)}
.ot p>strong:first-child{display:block;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin-bottom:2px}
.ot p.take>strong:first-child{color:var(--blue)}
.meta{font-size:15px;color:var(--mut);margin:-2px 0 12px}
.cpwrap{position:relative;margin:0 0 18px}
.copy{position:absolute;top:8px;right:8px;min-height:32px;font:inherit;font-size:13px;font-weight:600;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
footer{border-top:1px solid var(--grid);padding:24px max(5vw,18px);font-size:15px;color:var(--mut);text-align:center}
@media(max-width:600px){body{font-size:17px}.lead{font-size:18.5px}.kpi{padding:12px}.kpi span{font-size:13.5px}
.pcard{overflow-x:auto;padding-top:40px}.pzoom{width:600px;max-width:none}.ot p{font-size:16px}}
"""

JS = """$$('.copy').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).innerText);b.textContent='Copied'}catch(e){b.textContent='Select and copy'}setTimeout(()=>b.textContent='Copy',1600)}));"""


def only_child(tag, name):
    kids = [k for k in tag.contents if not (isinstance(k, NavigableString) and not k.strip())]
    return len(kids) == 1 and isinstance(kids[0], Tag) and kids[0].name == name


def starts_with_strong(tag, word):
    first = next((k for k in tag.contents if not (isinstance(k, NavigableString) and not k.strip())), None)
    return isinstance(first, Tag) and first.name == "strong" and first.get_text().strip().startswith(word)


def build(src, dst, site=None):
    text = open(src, encoding="utf-8").read()
    body = markdown.markdown(text, extensions=["tables", "fenced_code", "attr_list", "toc", "md_in_html"])
    soup = BeautifulSoup(body, "html.parser")
    title = soup.find("h1").get_text()
    nodes = [n for n in soup.contents if isinstance(n, Tag)]
    out, i, seen_h2, n_pre = [], 0, False, 0
    new = lambda name, **kw: soup.new_tag(name, **kw)
    while i < len(nodes):
        n = nodes[i]
        nxt = nodes[i + 1] if i + 1 < len(nodes) else None
        if n.name == "h2":
            seen_h2 = True
        if n.name == "table" and not seen_h2:
            heads = [th.decode_contents() for th in n.find_all("th")]
            labels = [td.decode_contents() for td in n.find_all("td")]
            k = BeautifulSoup('<div class="kpis">' + "".join(
                f'<div class="kpi"><b>{h}</b><span>{l}</span></div>' for h, l in zip(heads, labels)) + "</div>", "html.parser")
            out.append(k)
            h2s = [h for h in nodes if h.name == "h2"]
            if len(h2s) > 4:
                out.append(BeautifulSoup('<nav class="toc" aria-label="Sections">' + "".join(
                    f'<a href="#{h["id"]}">{html.escape(h.get_text())}</a>' for h in h2s) + "</nav>", "html.parser"))
            i += 1
            continue
        if n.name == "p" and only_child(n, "img"):
            img = n.find("img")
            src_ = img["src"]
            num = re.search(r"fig(\d+)", src_)
            fig = new("figure", attrs={"class": "wide"})
            card = BeautifulSoup(
                f'<div class="pcard"><span class="tag">{("Fig. " + num.group(1)) if num else "Slide"}</span>'
                f'<a class="pzoom" href="{src_}" aria-label="Open the full-size figure">'
                f'<img class="pfig" src="{src_}" alt="{html.escape(img.get("alt", ""))}"></a></div>', "html.parser")
            fig.append(card)
            if nxt is not None and nxt.name == "p" and only_child(nxt, "em"):
                cap = new("figcaption")
                inner = nxt.find("em").decode_contents()
                inner = re.sub(r"^(Fig\.\s*\d+\.)", r"<b>\1</b>", inner)
                cap.append(BeautifulSoup(inner, "html.parser"))
                fig.append(cap)
                i += 1
            out.append(fig)
            i += 1
            continue
        if n.name == "p" and starts_with_strong(n, "Table") and nxt is not None and nxt.name == "table":
            strong = n.find("strong")
            label = strong.get_text().strip().rstrip(".")
            strong.extract()
            fig = BeautifulSoup(f'<figure class="wide"><div class="card"><p class="ftitle"><span class="tag">{label}</span>{n.decode_contents().strip()}</p>'
                                f'<div class="scroll"></div></div></figure>', "html.parser")
            fig.find("div", class_="scroll").append(table_fix(nxt))
            i += 2
            if i < len(nodes) and nodes[i].name == "p" and only_child(nodes[i], "em"):
                fig.find("div", class_="card").append(BeautifulSoup(f'<p class="note">{nodes[i].find("em").decode_contents()}</p>', "html.parser"))
                i += 1
            out.append(fig)
            continue
        if n.name == "table":
            fig = BeautifulSoup('<figure class="wide"><div class="card"><div class="scroll"></div></div></figure>', "html.parser")
            fig.find("div", class_="scroll").append(table_fix(n))
            out.append(fig)
            i += 1
            continue
        if n.name == "p" and starts_with_strong(n, "Observation"):
            box = new("div", attrs={"class": "ot"})
            box.append(n)
            if nxt is not None and nxt.name == "p" and starts_with_strong(nxt, "Takeaway"):
                nxt["class"] = "take"
                box.append(nxt)
                i += 1
            out.append(box)
            i += 1
            continue
        if n.name == "p" and starts_with_strong(n, "Takeaway"):
            n["class"] = "take"
            box = new("div", attrs={"class": "ot"})
            box.append(n)
            out.append(box)
            i += 1
            continue
        if n.name == "h3" and nxt is not None and nxt.name == "p" and only_child(nxt, "em"):
            out.append(n)
            meta = BeautifulSoup(f'<p class="meta">{nxt.find("em").decode_contents()}</p>', "html.parser")
            out.append(meta)
            i += 2
            continue
        if n.name == "pre":
            n_pre += 1
            code = n.find("code")
            code["id"] = f"code{n_pre}"
            wrap = BeautifulSoup(f'<div class="cpwrap"><button class="copy" data-copy="code{n_pre}">Copy</button></div>', "html.parser")
            wrap.div.append(n)
            out.append(wrap)
            i += 1
            continue
        out.append(n)
        i += 1

    for box in out:
        if isinstance(box, Tag) and box.name == "div" and "ot" in (box.get("class") or []):
            for st in box.select("p > strong:first-child"):
                st.string = st.get_text().strip().rstrip(".:")
    main = "".join(str(x) for x in out)
    desc = re.sub(r"\s+", " ", (soup.find("p", class_="lead") or soup.find("p")).get_text()).strip()
    if site is not None:
        page = site_page(title, desc, main, **site)
        open(dst, "w", encoding="utf-8").write(page)
        print(f"{src} -> {dst}: {len(re.findall('class=\"pcard\"', page))} figures (website)")
        return
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<style>{CSS}</style>
</head>
<body>
<main><div class="col">
{main}
</div></main>
<footer>Agency · <a href="https://arxiv.org/abs/2611.12122">Paper</a> · <a href="https://github.com/agency-project/agency">GitHub</a></footer>
<script>{{const $$=s=>[...document.querySelectorAll(s)];{JS}}}</script>
</body>
</html>
"""
    open(dst, "w", encoding="utf-8").write(page)
    print(f"{src} -> {dst}: {len(re.findall('class=\"pcard\"', page))} figures")


NAV = """<a class="skip-link" href="#top">Skip to content</a>
<header class="site-nav"><div class="in">
<a class="brand" href="/"><svg viewBox="328 176 750 704" aria-hidden="true"><image href="/src/agency-logo.png" width="1442" height="1091" /></svg>Agency</a>
<nav aria-label="Main navigation"><a class="x" href="https://agency-project.github.io/Agency/docs/getting-started.html">Get started</a><a href="https://agency-project.github.io/Agency/">Docs</a><a class="x" href="https://agency-project.github.io/Agency/docs/api/">API</a><a href="/blog/">Blog</a><a class="gh" href="https://github.com/agency-project/agency" aria-label="GitHub" title="GitHub"><img src="/src/logos/github-mark.svg" alt="" width="22" height="22" /></a></nav>
</div></header>"""

FOOT = """<footer class="site-foot"><a href="/">Agency</a><a href="/blog/">Blog</a><a href="https://agency-project.github.io/Agency/">Docs</a><a href="https://arxiv.org/abs/2611.12122">Paper</a><a href="https://github.com/agency-project/agency">GitHub</a></footer>"""


def site_page(title, desc, main, kind, date, figures):
    """The agency-website page: the site's nav, footer and blog.css; figures served from `figures`."""
    import datetime
    main = re.sub(r'(src|href)="figures/', rf'\1="{figures}/', main)
    day = datetime.date.fromisoformat(date)
    kicker = f'<p class="kicker"><a href="/blog/">Blog</a> · {html.escape(kind)} · <time datetime="{date}">{day:%B} {day.day}, {day.year}</time></p>'
    main = main.replace("<h1", kicker + "\n<h1", 1)
    t, d = html.escape(title), html.escape(desc)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{t} | Agency</title>
<meta name="description" content="{d}" />
<meta property="og:title" content="{t}" />
<meta property="og:description" content="{d}" />
<meta property="og:type" content="article" />
<link rel="stylesheet" href="/src/blog/blog.css" />
</head>
<body>
<!-- Generated by scripts/build_blog.py from blog/posts/*.md: edit the Markdown, not this file. -->
{NAV}
<main id="top"><div class="col">
{main}
</div></main>
{FOOT}
<script type="module" src="/src/blog/copy.js"></script>
</body>
</html>
"""


def build_index(src, dst):
    """The blog's front page from blog/index.md: "# heading", a subtitle, then per post "## [title](url)", "Kind · date", summary."""
    import datetime
    text = re.sub(r"<!--.*?-->", "", open(src, encoding="utf-8").read(), flags=re.S)
    inline = lambda s: re.sub(r"^<p>|</p>$", "", markdown.markdown(s.strip()))
    head, *posts = re.split(r"^## ", text, flags=re.M)
    h1 = re.search(r"^# (.+)$", head, re.M)
    sub = head[h1.end():].strip()
    items = []
    for post in posts:
        first, _, rest = post.partition("\n")
        link = re.match(r"\[(.+)\]\((.+)\)\s*$", first.strip())
        if not link:
            sys.exit(f"{src}: a post heading must be a link, like ## [Title](/blog/slug/): {first!r}")
        paras = [x.strip() for x in rest.strip().split("\n\n") if x.strip()]
        meta = re.match(r"(.+?)\s*·\s*(\d{4}-\d{2}-\d{2})$", paras[0]) if paras else None
        if not meta:
            sys.exit(f"{src}: under {first.strip()!r} the first line must be like: News · 2026-12-13")
        kind, date = meta.groups()
        day = datetime.date.fromisoformat(date)
        image = next((x for x in paras[1:] if re.fullmatch(r"!\[[^\]]*\]\([^)]+\)", x)), None)
        summary = markdown.markdown("\n\n".join(x for x in paras[1:] if x is not image))
        thumb = ""
        if image:
            alt, src_ = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)", image).groups()
            thumb = f'<img class="post-thumb" src="{html.escape(src_)}" alt="{html.escape(alt)}" loading="lazy">'
        items.append(f'<li><a href="{html.escape(link.group(2))}"{' class="has-thumb"' if thumb else ''}>'
                     f'<div class="post-text"><span class="tag">{html.escape(kind)} · '
                     f'<time datetime="{date}">{day:%B} {day.day}, {day.year}</time></span>'
                     f'<h2>{inline(link.group(1))}</h2>{summary}</div>{thumb}</a></li>')
    desc = html.escape(BeautifulSoup(inline(sub), "html.parser").get_text()) if sub else "Posts from the Agency team."
    sub_html = f"<p>{inline(sub)}</p>" if sub else ""
    nav = NAV.replace('<a href="/blog/">Blog</a>', '<a href="/blog/" aria-current="page">Blog</a>')
    page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Blog | Agency</title>
<meta name="description" content="{desc}" />
<link rel="stylesheet" href="/src/blog/blog.css" />
</head>
<body>
<!-- Generated by scripts/build_blog.py from blog/index.md: edit the Markdown, not this file. -->
{nav}
<main id="top"><div class="col">
<header class="blog-hero"><h1>{inline(h1.group(1))}</h1>{sub_html}</header>
<ul class="post-list">
{chr(10).join(items)}
</ul>
</div></main>
{FOOT}
</body>
</html>
"""
    open(dst, "w", encoding="utf-8").write(page)
    print(f"{src} -> {dst}: {len(items)} posts")


def table_fix(t):
    t["class"] = "dt"
    for cell in t.find_all(["th", "td"]):
        style = cell.get("style", "")
        if "right" in style:
            cell["class"] = "n"
        if "style" in cell.attrs:
            del cell["style"]
        if "align" in cell.attrs:
            del cell["align"]
    return t


if __name__ == "__main__":
    # build.py SRC.md OUT.html                                   -> standalone page (claude.ai artifact)
    # build.py SRC.md OUT.html --site KIND YYYY-MM-DD FIGURES    -> agency-website page
    # build.py --index blog/index.md blog/index.html             -> the blog's front page
    if len(sys.argv) == 4 and sys.argv[1] == "--index":
        build_index(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 7 and sys.argv[3] == "--site":
        build(sys.argv[1], sys.argv[2], site={"kind": sys.argv[4], "date": sys.argv[5], "figures": sys.argv[6]})
    else:
        build(sys.argv[1], sys.argv[2])

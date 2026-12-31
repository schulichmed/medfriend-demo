"""Build search.json, the index behind the landing page's search of the whole site.

A row is [source, course, block, week, family, title, text, target]. source is "g" (a page), "n"
(lecture note), "q" (question), "c" (interactive chart) or "k" (a clinical skills card).
"""
import html, io, os, re
from urllib.parse import quote

TAG, SPACE = re.compile(r"<[^>]+>"), re.compile(r"\s+")
CARD = re.compile(r'<article class="test"[^>]*>(.*?)</article>', re.S)
TITLE = re.compile(r"<h1>(.*?)</h1>", re.S)
NOTE_CHARS, ANSWER_CHARS = 6000, 300


def plain(markup):
    return SPACE.sub(" ", html.unescape(TAG.sub(" ", markup or ""))).strip()


def flat(blocks):
    for b in blocks or []:
        if b.get("t") == "more":
            yield from flat(b.get("blocks"))
        else:
            yield b


def block_text(b):
    if b.get("t") == "table":
        cells = list(b.get("cols") or []) + [c for row in b.get("rows") or [] for c in row]
        return plain(b.get("lead", "")) + " " + plain(" ".join(cells))
    if b.get("t") == "figure":
        return plain(b.get("cap", ""))
    return plain(b.get("title", "")) + " " + plain(b.get("html", ""))


def question_rows(course, block, questions):
    for q in questions:
        pre = q.get("preamble") or ""
        pre = pre.get("html", "") if isinstance(pre, dict) else pre
        parts = [plain(pre), plain(q["stem"]), " ".join(plain(o.get("html", "")) for o in q["options"]),
                 plain(q["answer"])[:ANSWER_CHARS]]
        yield ["q", course, block, q["week"] or 0, q["family"], "Q%s · %s" % (q["num"], q["lecture"] or q["sourceLabel"]),
               " ".join(p for p in parts if p), q["qid"]]


def note_rows(course, block, notes):
    charts = set()
    for week in notes["weeks"]:
        for lec in week["lectures"]:
            for b in flat(lec.get("blocks")):
                href = b.get("interactive")
                if href and href not in charts:
                    charts.add(href)
                    name = re.sub(r"\.svg$", "", b.get("alt", "")).strip()
                    yield ["c", course, block, week.get("n") or 0, "", name[:1].upper() + name[1:],
                           "%s %s interactive chart" % (name, lec["name"]), "%s/%s" % (course, href)]
            if lec.get("hasNote") is not True:
                continue
            shown = lec.get("merged") or lec
            text = " ".join([lec.get("title") or "", plain(lec.get("framing")), plain(lec.get("keypoints"))]
                            + [block_text(b) for b in flat(lec.get("blocks"))])
            yield ["n", course, block, week.get("n") or 0, "", ("%s %s" % (shown.get("num", ""), shown["name"])).strip(),
                   SPACE.sub(" ", text).strip()[:NOTE_CHARS], lec["id"]]


def skill_rows(static):
    """One row per card on each static/<system>-exam/ page, and one per exam or skill page."""
    if not os.path.isdir(static):
        return
    for page in sorted(os.listdir(static)):
        path = os.path.join(static, page, "index.html")
        if not re.search(r"-(exam|skill)$", page) or not os.path.exists(path):
            continue
        with io.open(path, encoding="utf-8") as f:
            src = f.read()
        m = TITLE.search(src)
        name = plain(m.group(1)).split(":")[0] if m else page
        yield ["g", "cs", page, 0, "", name, "clinical skills " + page.replace("-", " "), page + "/"]
        for card in CARD.findall(src):
            h = re.search(r"<h4>(.*?)</h4>", card, re.S)
            if h:
                spot = quote(plain(h.group(1)), safe="").replace("-", "%2D")
                yield ["k", "cs", page, 0, "", "%s · %s" % (name, plain(h.group(1))), plain(card)[:1500],
                       "%s/#:~:text=%s" % (page, spot)]

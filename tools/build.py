"""Build the site into dist/.

Input:   hub.config.json, courses/, static/ (pages copied as they are), engine/, tools/templates/
Output:  dist/, a folder of static files any web host can serve

Run from the repo root:
    python tools/build.py                 the full site
    python tools/build.py --site starter  the small blank course in starter/
Needs Python 3.8+ and nothing else.
"""
import hashlib, html, io, json, os, re, shutil, sys
from html import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import check, search_index, showcase

SITE = ROOT
DIST = os.path.join(ROOT, "dist")
ENGINE = ["base.css", "portal.css", "portal.js", "quiz.js", "notes.js", "animfull.js", "glossary.js", "icon.svg",
          "hub.css", "hub.js", "search.js", "dx.css", "dx.js"]
NOCACHE = '<meta http-equiv="Cache-Control" content="no-cache, must-revalidate">'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900'
         '&display=swap" rel="stylesheet">')


def read(*path):
    with io.open(os.path.join(ROOT, *path), encoding="utf-8") as f:
        return f.read()


def content(*path):
    with io.open(os.path.join(SITE, *path), encoding="utf-8") as f:
        return json.load(f)


def template(name):
    return read("tools", "templates", name + ".html").rstrip("\n")


def digest(path):
    with io.open(path, "rb") as f:
        return hashlib.md5(f.read()).hexdigest()[:8]


def asset(name, base):
    """An engine file's URL, stamped with its content hash so a change is never cached away."""
    return "%s%s?v=%s" % (base, name, digest(os.path.join(ROOT, "engine", name)))


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with io.open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def tint(hex6, end, amount):
    rgb = [int(hex6.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    return "#%02x%02x%02x" % tuple(int(round(c + (end - c) * amount)) for c in rgb)


def accent(a):
    return "--q-accent:%s;--q-accent-soft:%s;--q-accent-ink:%s;" % (a, tint(a, 255, 0.88), tint(a, 0, 0.18))


def weeks_label(weeks):
    return ("Weeks " if re.search("[–-]", weeks) else "Week ") + weeks


def counted(questions):
    """Off-curriculum questions are kept for practice but not counted."""
    return sum(1 for q in questions if q["family"] != "offcurriculum")


def lecture_questions(questions, notes):
    """{note id: {n, lec}} for the 'practice this lecture' button. A note also counts the lectures it covers."""
    key = lambda x: (re.search(r"-(w\d+-\d+(?:\.\d+)?)$", x or "") or [None, None])[1]
    tests = [set("w%s-%s" % (r["w"], r["n"]) for r in q.get("review") or [] if r) for q in questions]
    out = {}
    for week in notes["weeks"]:
        for lec in week["lectures"]:
            if lec.get("hasNote") is not True:
                continue
            keys = [key(lec["id"])] + [key(c.get("key")) for c in lec.get("covers") or []]
            mine = [k for i, k in enumerate(keys) if k and k not in keys[:i] and any(k in t for t in tests)]
            if mine:
                out[lec["id"]] = {"n": sum(1 for t in tests if t & set(mine)), "lec": ",".join(mine)}
    return out


def anki_panel(course, block):
    """The Anki tab, and its card count. <block>.json lists what is in <block>.apkg; <block>-2 is a second part."""
    folder = os.path.join(SITE, "courses", course["slug"], "anki")
    names = sorted(f[:-5] for f in (os.listdir(folder) if os.path.isdir(folder) else [])
                   if re.match(re.escape(block["slug"]) + r"(-\d+)?\.json$", f))
    if not names:
        return ('<div class="tab-empty"><h2>No deck yet.</h2><p>Add <code>courses/%s/anki/%s.apkg</code> and its '
                'list, <code>%s.json</code>, and rebuild. See the README.</p></div>'
                % (course["slug"], block["slug"], block["slug"])), ""
    out, total = [], 0
    for name in names:
        m = content("courses", course["slug"], "anki", name + ".json")
        total += m["cards"]
        apkg = os.path.join(folder, name + ".apkg")
        get = ('<a class="deck-dl" href="anki/%s.apkg" download>Download the deck <span class="sz">%.0f MB</span></a>'
               % (name, os.path.getsize(apkg) / 1048576.0) if os.path.exists(apkg) else
               '<p class="deck-src">The deck file has not been added to this copy of the site.</p>')
        out.append('<div class="deck"><div class="deck-head"><div class="deck-what"><h2>%s, %s</h2>'
                   '<p class="deck-sum"><b>%d</b> cards across %d lectures.</p></div>%s</div>' % (
                       escape(course["short"]), escape(m.get("label") or weeks_label(block["weeks"]).lower()), m["cards"],
                       sum(len(w["lectures"]) for w in m["weeks"]), get))
        if name == names[0]:
            out.append('<div class="deck-how"><p><strong>To import it:</strong> open Anki on a computer, choose '
                       '<strong>File &rarr; Import</strong>, and pick the file. Each lecture arrives as its own subdeck.</p></div>')
        out.append('<div class="deck-weeks">')
        for w in m["weeks"]:
            out.append('<section class="deck-week"><p class="panel-h">%s <span class="tc">%d</span></p><ul class="deck-lecs">%s</ul></section>' % (
                escape(w["week"]), sum(l["cards"] for l in w["lectures"]),
                "".join('<li><span class="lc-n">%s</span><span class="lc-c"><b>%d</b></span></li>' % (escape(html.unescape(l["name"])), l["cards"])
                        for l in w["lectures"])))
        out.append("</div></div>")
    return "\n".join(out), ' <span class="tc">%d</span>' % total


def hub_card(name, main, links, when, tallies, hue, side=""):
    """A landing page card: a course and its blocks, or a set of extra pages."""
    return ('<div class="block-card%s" style="--hue:%s">\n<h2><a class="card-main" href="%s">%s</a></h2>\n'
            '<ul class="card-go">%s</ul>\n<span class="tally"><span class="when">%s</span>%s</span>\n</div>' % (
                side, hue, main, escape(name),
                "".join('<li><a href="%s">%s</a></li>' % (href, escape(label)) for label, href in links), escape(when),
                "".join("<span><b>{:,}</b> {}</span>".format(n, label) if n else "<span>%s coming soon</span>" % label.capitalize()
                        for n, label in tallies)))


def redirect(to):
    return '<!DOCTYPE html>\n<html lang="en"><meta charset="UTF-8"><title>Moved</title><meta http-equiv="refresh" content="0; url=%s"><a href="%s">Continue</a></html>\n' % (to, to)


def add_notice(text):
    """Put the config's notice at the top of every page, except charts and animations, which open inside notes."""
    bar = ('<p role="note" style="margin:0;padding:9px 16px;background:#ffd21f;color:#1c1400;border-bottom:3px solid #1c1400;'
           'text-align:center;font:800 20px/1.2 Archivo,system-ui,sans-serif">%s'
           '<span style="display:block;margin-top:2px;font-size:15px;font-weight:600;line-height:1.35">%s</span></p>'
           % (escape(text["title"]), escape(text["text"])))
    for folder, _, files in os.walk(DIST):
        if set(os.path.relpath(folder, DIST).split(os.sep)) & {"charts", "guides"}:
            continue
        for f in files:
            if f.endswith(".html"):
                path = os.path.join(folder, f)
                with io.open(path, encoding="utf-8") as h:
                    page = h.read()
                write(path, re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + bar, page, count=1))


def copy_static(contact):
    """static/ lands on top of dist/ unchanged, except that __CONTACT__ becomes the contact address."""
    for base, sub in [(os.path.join(SITE, "static"), "")] + [
            (os.path.join(SITE, "courses", c, "charts"), os.path.join(c, "charts")) for c in os.listdir(os.path.join(SITE, "courses"))]:
        for folder, _, files in os.walk(base):
            out = os.path.join(DIST, sub, os.path.relpath(folder, base))
            os.makedirs(out, exist_ok=True)
            for f in files:
                src, dst = os.path.join(folder, f), os.path.join(out, f)
                if f.endswith((".html", ".js")):
                    with io.open(src, encoding="utf-8") as h:
                        write(dst, h.read().replace("__CONTACT__", contact))
                else:
                    shutil.copy(src, dst)


def main():
    problems = check.run(SITE)
    if problems:
        print("\n".join(problems))
        print("\n%d problem(s). Nothing was built." % len(problems))
        return 1
    cfg = content("hub.config.json")
    site = cfg["siteName"]
    shutil.rmtree(DIST, ignore_errors=True)
    os.makedirs(DIST)
    for name in ENGINE:
        shutil.copy(os.path.join(ROOT, "engine", name), DIST)
    copy_static(cfg["contact"])

    footer = ('<footer>\n<p><strong>%s</strong> Questions or corrections: <a href="mailto:%s">%s</a>.</p>\n</footer>'
              % (escape(cfg["disclaimer"]), escape(cfg["contact"]), escape(cfg["contact"])))
    theme = template("theme")

    def common(base):
        return dict(nocache=NOCACHE, fonts=FONTS, theme=theme, toggle=template("toggle"), footer=footer,
                    favicon='<link rel="icon" type="image/svg+xml" href="%s">' % asset("icon.svg", base),
                    **{n.replace(".", "_"): asset(n, base) for n in ENGINE if n != "icon.svg"})

    def finish(page):
        if cfg.get("indexed"):
            page = page.replace('<meta name="robots" content="noindex, nofollow">\n', "")
        return page

    cards, rows, pages, all_notes = [], [], [], 0
    meta = {"courses": [], "families": {}}
    for course in cfg["courses"]:
        c = course["slug"]
        src, out = os.path.join(SITE, "courses", c), os.path.join(DIST, c)
        for folder in ("notes", "questions"):
            shutil.copytree(os.path.join(src, folder), os.path.join(out, "data", folder))
        for folder in ("assets", "anki"):
            if os.path.isdir(os.path.join(src, folder)):
                shutil.copytree(os.path.join(src, folder), os.path.join(out, folder), ignore=shutil.ignore_patterns("*.json"))
        shared = {"course": course["short"], "site": site, "store": "hub.%s.v1." % c, "dir": c,
                  "families": course["families"], "contact": cfg["contact"], "report": cfg["reportUrl"]}
        glossary = os.path.join(src, "glossary.json")
        if os.path.exists(glossary):
            shutil.copy(glossary, os.path.join(out, "data", "glossary.json"))
            shared["gv"] = digest(glossary)
        guides = os.path.join(src, "guides.json")       # learning objectives, and animations inside notes
        if os.path.exists(guides):
            shutil.copy(guides, os.path.join(out, "data", "guides.json"))
        meta["courses"].append({"slug": c, "name": course["name"], "short": course["short"],
                                "blocks": [[b["slug"], b["name"]] for b in course["blocks"]]})
        meta["families"].update((f["key"], f["name"]) for f in course["families"])
        write(os.path.join(out, "index.html"), redirect(course["blocks"][0]["slug"] + ".html"))

        def nav(active):
            rows = ['<a class="home" href="../index.html">All courses</a>']
            rows += ['<a href="%s.html"%s>%d &middot; %s</a>' % (
                b["slug"], ' class="here"' if b["slug"] == active else "", i, escape(b["name"]))
                for i, b in enumerate(course["blocks"], 1)]
            rows.append('<a href="qbank.html" class="qbank%s">Question bank</a>' % (" here" if active == "qbank" else ""))
            return "\n".join(rows)

        pooled, total, notes_total = [], 0, 0
        for n, block in enumerate(course["blocks"], 1):
            b = block["slug"]
            questions = content("courses", c, "questions", b + ".json")
            notes = content("courses", c, "notes", b + ".json")
            lectures = [l for w in notes["weeks"] for l in w["lectures"] if not l.get("folded")]
            written = sum(1 for l in lectures if l.get("hasNote") or l.get("coveredBy"))
            notes_total += written
            total += counted(questions)
            hashes = {"qv": digest(os.path.join(src, "questions", b + ".json")),
                      "nv": digest(os.path.join(src, "notes", b + ".json"))}
            info = dict(slug=b, n=n, name=block["name"], weeks=block["weeks"], **hashes)
            pooled.append(info)
            page = dict(shared, lecq=lecture_questions(questions, notes), **info)
            if block.get("imaging"):
                page["imaging"] = block["imaging"]
            if os.path.exists(guides):
                page["guv"] = digest(guides)
            anki, ankic = anki_panel(course, block)
            rows += list(search_index.note_rows(c, b, notes)) + list(search_index.question_rows(c, b, questions))
            known = "%s %s week weeks block" % (course["short"], course["name"])
            for what, words, href in (("lecture notes", "", "%s/%s.html" % (c, b)), ("question bank", " practice questions quiz test", "%s/qbank.html#block=%s" % (c, b)),
                                      ("Anki deck", " flashcards cards download", "%s/%s.html#anki" % (c, b))):
                if (what != "lecture notes" or written) and (what != "Anki deck" or ankic):
                    pages.append(["g", c, b, 0, "", "%s %s" % (block["name"], what), known + words, href])
            write(os.path.join(out, b + ".html"), finish(template("block").format(
                name=escape(block["name"]), course=escape(course["short"]), desc=escape(block["blurb"]),
                lead=escape(block["blurb"]), accent=accent(block.get("accent", course["accent"])),
                blocknav=nav(b), slug=b, written=written, lectures=len(lectures), questions=counted(questions),
                eyebrow=escape("%s · %s · Block %d · %s" % (site, course["short"], n, weeks_label(block["weeks"]))),
                anki=anki, ankitc=ankic, block_json=script_json(page), **common("../"))))
        weeks = course["blocks"][0]["weeks"].split("–")[0] + "–" + course["blocks"][-1]["weeks"].split("–")[-1]
        eyebrow = "Every block · Weeks %s · %d questions" % (weeks, total)
        bank = dict(shared, slug="term", name="the whole course", eyebrow=eyebrow, blocks=pooled)
        lead = "Every question in %s. Filter by block, week, set, or whether you got it right, or sit a timed test." % course["name"]
        tagged = any(q.get("tags") for b in course["blocks"]
                     for q in content("courses", c, "questions", b["slug"] + ".json"))
        panel = template("questions").format(questions=total, hidden="", blockhidden="", taghidden="" if tagged else " hidden")
        write(os.path.join(out, "qbank.html"), finish(template("bank").format(
            course=escape(course["short"]), desc=escape(lead), lead=escape(lead), accent=accent(course["accent"]),
            blocknav=nav("qbank"), eyebrow=escape("%s · %s · %s" % (site, course["short"], eyebrow)), total=total,
            qpanel=panel, block_json=script_json(bank), **common("../"))))
        all_notes += notes_total
        cards.append(hub_card(course["name"], "%s/%s.html" % (c, course["blocks"][0]["slug"]),
                              [(b["name"], "%s/%s.html" % (c, b["slug"])) for b in course["blocks"]] + [("Question bank", "%s/qbank.html" % c)],
                              (course["year"] + ", " if course.get("year") else "") + "%d block%s" % (len(pooled), "" if len(pooled) == 1 else "s"),
                              [(notes_total, "lecture notes"), (total, "practice questions")], course["accent"]))
        print("%-10s %d blocks, %d questions" % (c, len(pooled), total))

    for i, extra in enumerate(cfg.get("extras", [])):
        cards.append(hub_card(extra["name"], extra["links"][0][1], [(l[0], l[1]) for l in extra["links"]], extra["when"], [],
                              "#2f5d7c", " is-side" + (" is-look" if i else "")))
        pages += [["g", "", "", 0, "", l[0], "%s %s" % (extra["name"], l[2] if len(l) > 2 else ""), l[1]] for l in extra["links"]]
    skills = list(search_index.skill_rows(os.path.join(SITE, "static")))
    if skills:
        meta["courses"].append({"slug": "cs", "name": "Clinical Skills", "short": "Clinical Skills", "blocks": []})
    write(os.path.join(DIST, "search.json"), json.dumps({"meta": meta, "rows": pages + rows + skills}, ensure_ascii=False, separators=(",", ":")))

    daily = os.path.join(SITE, "courses", "dailydx.json")
    if os.path.exists(daily):
        d = content("courses", "dailydx.json")
        used = set((p["course"], p["block"]) for p in d["puzzles"])
        d.update(site=site, start=cfg["dailyStart"], timeZone=cfg["timeZone"], courses=[
            {"slug": c["slug"], "short": c["short"], "blocks": [[b["slug"], b["name"]] for b in c["blocks"] if (c["slug"], b["slug"]) in used]}
            for c in cfg["courses"] if any(x[0] == c["slug"] for x in used)])
        write(os.path.join(DIST, "dailydx", "cases.js"), "window.DAILYDX=" + json.dumps(d, ensure_ascii=False) + ";\n")
        write(os.path.join(DIST, "dailydx", "index.html"), finish(template("dailydx").format(
            site=escape(site), n=len(d["puzzles"]), accent=accent(cfg["courses"][0]["accent"]), cases_v=digest(daily), **common("../"))))

    inside = ""
    if os.path.exists(os.path.join(SITE, "courses", "showcase.json")):
        show = content("courses", "showcase.json")
        pick, folder = show["filter"], lambda c, kind: ("courses", c, kind)
        course = next(c for c in cfg["courses"] if c["slug"] == pick["course"])
        art, left = showcase.dots([(b["slug"], b["name"], content(*folder(course["slug"], "questions"), b["slug"] + ".json"))
                                   for b in course["blocks"]], pick["block"], pick["week"])
        decks = [content(*folder(c["slug"], "anki"), f) for c in cfg["courses"]
                 for f in (os.listdir(os.path.join(SITE, *folder(c["slug"], "anki"))) if os.path.isdir(os.path.join(SITE, *folder(c["slug"], "anki"))) else [])
                 if f.endswith(".json")]
        values = {"dots": art, "block": next(b["name"] for b in course["blocks"] if b["slug"] == pick["block"]), "week": str(pick["week"]),
                  "notes": "{:,}".format(all_notes), "questions": "{:,}".format(sum(1 for r in rows if r[0] == "q")),
                  "cards": "{:,}".format(sum(d["cards"] for d in decks))}
        values.update(("n%d" % i, "{:,}".format(n)) for i, n in enumerate(left))
        inside = showcase.html(show, values)

    mascot = '<img class="mascot" src="%s" alt="" decoding="async">' % cfg["mascot"] if cfg.get("mascot") else ""
    write(os.path.join(DIST, "index.html"), finish(template("index").format(
        short=escape(site), desc=escape(cfg["tagline"]), hero=escape(cfg["tagline"]), mascot=mascot, accent=accent(cfg["courses"][0]["accent"]),
        cards="\n".join(cards), inside=inside, searchv=digest(os.path.join(DIST, "search.json")), **common(""))))
    if cfg.get("notice"):
        add_notice(cfg["notice"])
    print("Built dist/. Preview it with:  python -m http.server 8000 --directory dist")
    return 0


def script_json(obj):
    """JSON that is safe inside a <script> tag."""
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


if __name__ == "__main__":
    if "--site" in sys.argv:
        SITE = os.path.abspath(sys.argv[sys.argv.index("--site") + 1])
    sys.exit(main())

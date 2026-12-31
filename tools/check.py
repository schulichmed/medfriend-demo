"""Check hub.config.json and every note and question before they are published.

Run from the repo root:  python tools/check.py        (or: python tools/check.py starter)
Exits 1 and lists what is wrong, or prints a count and exits 0.
"""
import io, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# only inside a real tag: "sudden onset = stroke" in a sentence is fine
UNSAFE = re.compile(r"<\s*(script|iframe|object|embed)\b|<[^>]*\son\w+\s*=|<[^>]*(href|src)\s*=\s*[\"']?\s*javascript:", re.I)
QUESTION = ("qid", "num", "week", "weekLabel", "family", "source", "sourceLabel", "lecture", "lectureMeta", "stem",
            "kind", "options", "correct", "multi", "free", "unscorable", "keyed", "answerTitle", "answer", "flags", "review")


def load(site, path, problems):
    try:
        with io.open(os.path.join(site, path), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError) as e:
        problems.append("%s: %s" % (path, e))


def strings(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from strings(v)
    elif isinstance(x, list):
        for v in x:
            yield from strings(v)


def run(site=None):
    site = site or ROOT
    problems = []
    cfg = load(site, "hub.config.json", problems)
    if not cfg:
        return problems
    for key in ("siteName", "tagline", "contact", "reportUrl", "disclaimer", "courses"):
        if key not in cfg:
            problems.append("hub.config.json: missing %r" % key)
    seen = set()
    for course in cfg.get("courses", []):
        families = set(f["key"] for f in course["families"])
        lectures, reviews = set(), []
        if not re.match(r"^[a-z0-9]+$", course["slug"]):
            problems.append("course %r: use lowercase letters and digits" % course["slug"])
        for block in course["blocks"]:
            if not re.match(r"^[a-z0-9]{1,12}$", block["slug"]):
                problems.append("block %r: use 1 to 12 lowercase letters or digits" % block["slug"])
            base = "courses/%s" % course["slug"]
            npath, qpath = "%s/notes/%s.json" % (base, block["slug"]), "%s/questions/%s.json" % (base, block["slug"])
            notes, questions = load(site, npath, problems), load(site, qpath, problems)
            for path, data in ((npath, notes), (qpath, questions)):
                if any(UNSAFE.search(s) for s in strings(data)):
                    problems.append("%s: scripts, frames and event handlers are not allowed in content" % path)
            for week in (notes or {}).get("weeks", []):
                for lec in week["lectures"]:
                    want = "%s-w%s-%s" % (block["slug"], week["n"], lec["num"])
                    numbered = re.match(r"^\d+(\.\d+)?$", lec["num"])     # a session with no number may use any id
                    if numbered and lec["id"] != want and not lec["id"].startswith(block["slug"] + "-"):
                        problems.append("%s: lecture id %r should be %r" % (npath, lec["id"], want))
                    if lec["id"] in seen:
                        problems.append("%s: lecture id %r is used twice" % (npath, lec["id"]))
                    seen.add(lec["id"])
                    lectures.add((str(week["n"]), lec["num"]))
            for q in questions or []:
                where = "%s: %s" % (qpath, q.get("qid", "a question with no qid"))
                missing = [k for k in QUESTION if k not in q]
                if missing:
                    problems.append("%s: missing %s" % (where, ", ".join(missing)))
                    continue
                if not re.match(r"^[A-Za-z0-9-]{3,80}$", q["qid"]):
                    problems.append("%s: a qid is 3 to 80 letters, digits or hyphens" % where)
                if q["qid"] in seen:
                    problems.append("%s: this qid is used twice" % where)
                seen.add(q["qid"])
                if q["family"] not in families:
                    problems.append("%s: family %r is not in hub.config.json" % (where, q["family"]))
                letters = [o["letter"] for o in q["options"]]
                if q["kind"] == "mcq" and (not q["correct"] or not set(q["correct"]) <= set(letters)):
                    problems.append("%s: the key %s is not among the options %s" % (where, q["correct"], letters))
                if len(q["correct"]) > 1 and not q["multi"]:
                    problems.append("%s: more than one correct letter needs multi: true" % where)
                if not q["answer"].strip():
                    problems.append("%s: write an explanation" % where)
                if not q["review"] and any(lec.get("hasNote") for w in (notes or {}).get("weeks", []) for lec in w["lectures"]):
                    problems.append("%s: name the lecture that supports the answer in review" % where)
                reviews += [(where, str(r["w"]), r["n"]) for r in q["review"] or []]
        for where, w, n in reviews:
            if n and (w, n) not in lectures:
                problems.append("%s: review names week %s lecture %s, which has no entry in notes" % (where, w, n))
    return problems


if __name__ == "__main__":
    found = run(os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None)
    print("\n".join(found) if found else "All content passes.")
    sys.exit(1 if found else 0)

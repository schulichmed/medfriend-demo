"""Tests for the content checker, the builder and the report script. No network, no GitHub."""
import copy, io, json, os, shutil, sys, tempfile, unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
os.chdir(os.path.join(ROOT, "starter"))     # report_to_pr reads the course list from here
import build, check, report_to_pr

ISSUE = """```report
course: demo
block: heart
%s
reason: %s
page: http://localhost:8000/demo/qbank.html
```

### What is wrong
%s

_Sent from the Report button on the question. The Action opens a pull request._"""


class Sandbox(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        for name in ("starter/courses", "engine", "tools"):
            shutil.copytree(os.path.join(ROOT, name), os.path.join(self.dir, name.split("/")[-1]))
        shutil.copy(os.path.join(ROOT, "starter", "hub.config.json"), self.dir)
        self.old = check.ROOT, build.ROOT, build.DIST, build.SITE, os.getcwd()
        check.ROOT = build.ROOT = build.SITE = self.dir
        build.DIST = os.path.join(self.dir, "dist")
        os.chdir(self.dir)
        self.path = os.path.join("courses", "demo", "questions", "heart.json")

    def tearDown(self):
        check.ROOT, build.ROOT, build.DIST, build.SITE = self.old[:4]
        os.chdir(self.old[3])
        shutil.rmtree(self.dir, ignore_errors=True)

    def edit(self, change):
        with io.open(self.path, encoding="utf-8") as f:
            rows = json.load(f)
        change(rows)
        with io.open(self.path, "w", encoding="utf-8") as f:
            json.dump(rows, f)
        return "\n".join(check.run())


class CheckTest(Sandbox):
    def test_sample_course_passes(self):
        self.assertEqual(check.run(), [])

    def test_bad_key(self):
        self.assertIn("not among the options", self.edit(lambda r: r[0].update(correct=["Z"])))

    def test_duplicate_id(self):
        self.assertIn("used twice", self.edit(lambda r: r.append(copy.deepcopy(r[0]))))

    def test_unknown_lecture(self):
        self.assertIn("no entry in notes", self.edit(lambda r: r[0]["review"][0].update(n="99")))

    def test_missing_explanation(self):
        self.assertIn("write an explanation", self.edit(lambda r: r[0].update(answer=" ")))

    def test_unsafe_html(self):
        for bad in ("<script>x</script>", '<img src="a" onerror="x">', '<a href="javascript:x">y</a>'):
            self.assertIn("not allowed", self.edit(lambda r: r[0].update(stem=bad)), bad)

    def test_ordinary_sentences_are_not_unsafe(self):
        self.assertEqual("", self.edit(lambda r: r[0].update(stem="<p>Sudden onset = urgent. 3 &lt; 5</p>")))


class BuildTest(Sandbox):
    def test_builds_every_page(self):
        self.assertEqual(build.main(), 0)
        for page in ("index.html", "demo/heart.html", "demo/lungs.html", "demo/qbank.html"):
            with io.open(os.path.join(build.DIST, page), encoding="utf-8") as f:
                self.assertIn("</html>", f.read())

    def test_refuses_bad_content(self):
        self.edit(lambda r: r[0].update(correct=["Z"]))
        self.assertEqual(build.main(), 1)
        self.assertFalse(os.path.exists(build.DIST))


class ReportTest(Sandbox):
    def test_question_report_adds_an_escaped_flag(self):
        r = report_to_pr.parse_report(ISSUE % ("qid: heart-w1-q1", "wrong-key", "Should be <script>B</script>"))
        path, ident, thing, ok = report_to_pr.target_of(r)
        self.assertTrue(ok)
        self.assertEqual((ident, thing), ("heart-w1-q1", "question"))
        with io.open(path, encoding="utf-8") as f:
            flag = json.load(f)[0]["flags"][-1]
        self.assertEqual(flag["type"], "report")
        self.assertNotIn("<script>", flag["html"])
        self.assertEqual(check.run(), [])

    def test_note_report(self):
        r = report_to_pr.parse_report(ISSUE % (
            "kind: note\nlecture: heart-w1-01\nname: Path of blood through the heart", "missing", "Add the valves"))
        self.assertTrue(report_to_pr.target_of(r)[3])

    def test_a_flag_leaves_the_rest_of_the_file_alone(self):
        with io.open(self.path, encoding="utf-8") as f:
            before = f.read().splitlines()
        report_to_pr.target_of(report_to_pr.parse_report(ISSUE % ("qid: heart-w1-q1", "typo", "Spelling")))
        with io.open(self.path, encoding="utf-8") as f:
            after = f.read().splitlines()
        self.assertLess(len(after) - len(before), 10)

    def test_ignores_what_is_not_a_report(self):
        self.assertIsNone(report_to_pr.parse_report("Hello"))
        self.assertIsNone(report_to_pr.parse_report((ISSUE % ("qid: heart-w1-q1", "typo", "x")).replace("demo", "../x")))

    def test_unknown_question(self):
        r = report_to_pr.parse_report(ISSUE % ("qid: no-such-q", "typo", "Spelling"))
        self.assertFalse(report_to_pr.target_of(r)[3])


if __name__ == "__main__":
    unittest.main()

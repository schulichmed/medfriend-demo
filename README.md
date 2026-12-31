# Study Hub template

**[Try the live demo](https://schulichmed.github.io/medfriend-demo/)**

A website for a class's lecture notes and practice questions that each year can hand to the next. Readers can report a mistake on any item, each report becomes a proposed fix, and a person approves every change.

It is the code behind Schulich MedFriend, and it comes filled in so you can see what a finished hub looks like: four courses, their notes and interactive charts, clinical skills pages, and trainers for chest imaging, ECGs and heart and lung sounds. The question banks hold a short sample from each block. `starter/` has a tiny made-up course to copy when you begin your own.

> **The filled-in content is not open source.** It was written by Schulich medical students from their own courses, and it is here so you can see a finished hub. Please do not republish it. Read [CONTENT-NOTICE.md](CONTENT-NOTICE.md) before reusing anything outside the code and `starter/`.

**What readers get**

- One search box for every note, question, chart and skills page
- Notes by week and lecture, with learning objectives, a glossary, and a list of lectures still to be written
- Interactive charts inside the notes: read them, walk through them a step at a time, or test yourself
- Clinical skills pages, pattern trainers, and Daily Dx, a diagnosis puzzle that changes each day
- One question bank per course: filter by block, week, set, topic or past mistakes, sit a timed test, or answer from memory with the options hidden
- Progress and private notes saved in their own browser, with a file to back them up
- A Report button on every question and note
- Dark mode and a phone layout

**What maintainers get**

- Content in plain JSON files, checked automatically before it is published
- A build that needs only Python, and makes a folder any web host can serve
- Instructions that let an AI coding assistant help with updates, with a person approving each one

## Quick start

You need Python 3.8 or later.

```
python tools/build.py
python -m http.server 8000 --directory dist
```

To see the small blank course instead, build with `python tools/build.py --site starter`.

Open <http://localhost:8000>. Opening the files directly from disk will not work, because browsers block the pages from loading their data.

## Make it yours

1. On GitHub, choose **Use this template**. Keep your copy private if it will hold course materials.
2. Edit `hub.config.json`: the site name, tagline, contact address, disclaimer, and your courses.
3. Delete what is in `courses/` and `static/`, then copy `starter/courses/demo` and `starter/hub.config.json` over as your starting point. Keep `courses/pom2/charts/{chart.css,chart.js,flow.js,theme.js}` if you want interactive charts.
4. Read [CONTENT-NOTICE.md](CONTENT-NOTICE.md) before adding anything you did not write.
5. Run `python tools/check.py`, then build.

### Courses and blocks

```
hub.config.json
courses/
  <course>/
    notes/<block>.json
    questions/<block>.json
    glossary.json          optional
    guides.json            optional learning objectives and animations
    assets/                optional pictures
    charts/                optional interactive charts, one folder each
    anki/<block>.json      optional list of what is in the flashcard deck
    anki/<block>.apkg      optional deck; decks are large, so git ignores them
  dailydx.json             optional Daily Dx puzzles
  showcase.json            optional "What's inside" scenes for the landing page
static/                    pages copied into the site as they are: clinical skills, trainers, pictures
```

In `hub.config.json`, each course has a `slug` (its folder name), a list of `blocks`, and `families`, which are the question sets readers can filter by. Number weeks once across the whole course, and write a block's weeks with an en dash, like `1–4`. A family with the key `offcurriculum` is kept for practice but left out of the counts.

`notice` (a `title` and `text`) is a banner across the top of every page; delete it to take the banner away. `extras` adds cards to the landing page for the pages in `static/`. `mascot` is the landing page picture, and can be left out. In `static/`, `__CONTACT__` is replaced by your contact address.

Do not change a course slug, block slug or question `qid` once people are using the site. Saved progress is filed under them.

### Add a note

Each lecture is an entry under its week in `notes/<block>.json`. The `id` must be `<block>-w<week>-<num>`. A lecture with `"hasNote": false` is listed as not written yet, so gaps stay visible.

| Field | What it holds |
|---|---|
| `title`, `framing` | The heading, and a sentence or two on the main idea |
| `kpgrid` | Key points, each `[label, point, detail]` |
| `blocks` | The body, in order |
| `flags` | Reader reports waiting for review |

Types of block: `note` (any HTML), `main` (a section's one key line), `table` (`cols`, `rows`, and an optional `lead`), `callout` (`kind`, `title`, `html`), `more` (a fold with a `title` and its own `blocks`), `list` (`html`), and `figure` (`src`, `alt`, `cap`, with `interactive` pointing at a folder in `charts/`).

### Add a question

Copy a question from `starter/courses/demo` and change it.

| Field | What it holds |
|---|---|
| `qid` | A permanent id: letters, digits and hyphens |
| `week`, `weekLabel`, `lecture` | Where it is filed |
| `family` | A key from the course's `families` |
| `stem`, `options`, `correct` | The question, its lettered options, and the correct letters |
| `multi` | `true` when more than one letter is correct |
| `answer` | The explanation. Required |
| `review` | The lecture that supports the answer: week `w`, number `n`, title `t`. Required |
| `tags` | Topics for the "Show only" filter |
| `flags` | Notes shown with the answer, such as "Key corrected" |

`python tools/check.py` catches a key that is not among the options, a repeated id, a lecture that does not exist, a missing explanation, and scripts in content.

## Reports

Out of the box, Report opens an email to your contact address. To turn reports into issues and proposed fixes instead, follow [tools/report-worker/README.md](tools/report-worker/README.md). It takes a free Cloudflare account and a GitHub token.

A report adds a flag to the item in a pull request. It never edits the question itself. A person checks it against the current lecture, makes the fix or rejects it, removes the flag, and approves. The Check workflow does not start on its own for these automatic pull requests; it runs once someone pushes a fix, or you can close and reopen the pull request.

## Publish it

Build, then upload `dist/` to any static host. For GitHub Pages, run the **Publish to GitHub Pages** workflow by hand after choosing GitHub Actions under Settings > Pages.

**A static site has no sign-in.** Anyone with the address can read everything, and hiding a page from search engines does not protect it. If your materials must stay within your school, put the site behind your host's access control first.

## Keep it current

- [AGENTS.md](AGENTS.md) holds the rules an AI assistant follows here.
- [prompts/](prompts) has ready-made requests for updating a lecture and working through reports.
- [docs/HANDOVER.md](docs/HANDOVER.md) is for passing the hub to the next class.
- [CONTRIBUTING.md](CONTRIBUTING.md) is for anyone sending a change.

## Limits

- Accounts, syncing between devices and sign-in are not included.
- Page fonts load from Google Fonts. Remove `FONTS` in `tools/build.py` if you would rather not use it.
- The code in `engine/` can also show things this template has no tools for, such as high-yield tags. There is no tool here for drawing charts or making flashcard decks. Some comments name scripts that are not included.
- Student review does not replace faculty review. Say so on your site.

## Licence

The code is MIT licensed; see [LICENSE](LICENSE). It covers the code and `starter/`. It does not cover `courses/` or `static/`: see [CONTENT-NOTICE.md](CONTENT-NOTICE.md).

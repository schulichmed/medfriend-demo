# Contributing

**Spotted a mistake?** Use the Report button on the question or note. That is the most useful thing you can do, and you do not need a GitHub account.

**Changing something yourself?**

1. Make a branch.
2. Edit the files. Content is under `courses/`, the site's look and behaviour under `engine/`, and the page builder under `tools/`.
3. Run these, and look at the result in a browser:

   ```
   python tools/check.py
   python -m unittest discover -s tests
   python tools/build.py
   ```

4. Open a pull request. Say what changed, why, and which lecture supports it.

**What reviewers look for**

- The fix matches the current lecture, and names it.
- The explanation agrees with the answer key.
- A corrected key carries a flag titled "Key corrected" saying what changed and why.
- Nothing is included without permission. See [CONTENT-NOTICE.md](CONTENT-NOTICE.md).
- If AI helped, a person has checked the result against the source.

Someone other than the author should approve the change.

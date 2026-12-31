"""The landing page's "What's inside": one stage and a tab per feature, each played as a few short scenes.

The words, links and scenes are courses/showcase.json; hub.css animates them and hub.js decides which
one is on. A scene is decoration, hidden from screen readers, which get the words beside it.
"""


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;")


def dots(blocks, pick, week):
    """Every question in a course as a dot, a row per block. Four layers: each filter clears one and the last
    stays. blocks is [(slug, name, questions)]. Returns the drawing and the four counts."""
    layers, names, counts, y, gap = ["", "", "", ""], "", [0, 0, 0, 0], 2, 3.4
    cols = max(16, max(len(q) for _, _, q in blocks) // 6)
    for slug, name, questions in blocks:
        names += '<text class="%s" x="-3" y="%.1f">%s</text>' % ("mine" if slug == pick else "", y + .8, esc(name))
        for i, q in enumerate(questions):
            k = 0 if slug != pick else 1 if q["week"] != week else 3 if q.get("hy") == 1 else 2
            layers[k] += "M%.1f %.1fh0" % (i % cols * gap, y + i // cols * gap)
            for j in range(k + 1):
                counts[j] += 1
        y += (len(questions) + cols - 1) // cols * gap + 4
    paths = "".join('<path class="q%d" style="stroke-width:%s" d="%s"/>' % (k, 2.4 if k == 3 else 1.7, d) for k, d in enumerate(layers))
    return '<svg class="dots" viewBox="-24 -2 %.0f %.0f">%s%s</svg>' % (cols * gap + 26, y, names, paths), counts


def html(data, values):
    """values fills the {name} places in the counts and scenes."""
    def fill(s):
        for k, v in values.items():
            s = s.replace("{%s}" % k, v)
        return s

    tabs, panels, art = [], [], []
    for i, f in enumerate(data["features"]):
        tabs.append('<button class="show-tab" type="button" role="tab" id="show-t-%s" aria-controls="show-%s" aria-selected="%s"%s>%s</button>'
                    % (f["id"], f["id"], "false" if i else "true", ' tabindex="-1"' if i else "", esc(f["tab"])))
        panels.append('<div class="show-panel" role="tabpanel" id="show-%s" aria-labelledby="show-t-%s">\n<ul class="show-beats">\n%s\n</ul>\n'
                      '<p class="show-count">%s</p>\n<ul class="show-go">%s</ul>\n</div>' % (
                          f["id"], f["id"], "\n".join('<li data-beat="%s"><h3>%s</h3><p>%s</p></li>' % (b["scene"], esc(b["title"]), esc(b["text"])) for b in f["beats"]),
                          esc(fill(f["count"])), "".join('<li><a href="%s">%s</a></li>' % (url, esc(name)) for name, url in f["links"])))
        art += ['<div class="sc sc-%s" id="sc-%s" style="--ms:%ss">%s</div>' % (b["scene"], b["scene"], b["seconds"], fill(b["html"])) for b in f["beats"]]
    return ('<section class="hub-about" aria-labelledby="about-h">\n<div class="about-head"><h2 id="about-h">What&rsquo;s inside</h2></div>\n'
            '<div class="show" data-show>\n<div class="show-tabs" role="tablist" aria-label="What&rsquo;s inside">\n%s\n</div>\n'
            '<div class="show-body">\n<div class="show-panels">\n%s\n</div>\n<div class="show-stage" hidden>\n<div class="show-art" aria-hidden="true">\n%s\n</div>\n'
            '<div class="show-bar"><div class="show-ticks"></div><button class="show-play" type="button">Pause</button></div>\n</div>\n</div>\n</div>\n</section>'
            % ("\n".join(tabs), "\n".join(panels), "\n".join(art)))

# Chaewon Yun — personal website

A static site with no build step, hosted on GitHub Pages.

## Updating

| What | Where |
| --- | --- |
| News and activities on the front page | `data.js` (newest first; each entry has `date`, `en`, `ko`) |
| About text | `about.html` |
| Short CV (default on the cv page) | `cv.html`, the `#cv-short` section |
| Long CV ("long cv" in the sidebar) | `cv.html`, the `#cv-long` section |
| Downloadable PDF | `cv/yun_cv_long.pdf`, compiled from `cv/yun_cv_long.tex`. After editing the `.tex`, recompile and replace the PDF, keeping the same name. |
| CV sources | `cv/yun_cv_short.tex` and `cv/yun_cv_long.tex` (no home address or birth details, since this repo is public) |
| Colors, fonts, column width | the `:root` block at the top of `style.css` |

Bilingual text is written as pairs: `<span lang="en">…</span><span lang="ko">…</span>`.
The en/ko button shows one language and remembers the choice. `?lang=ko` in the URL also works.

## Preview locally

```bash
python3 -m http.server
```

Then open http://localhost:8000.

## Handwritten headings

The name and headings are transparent SVG images in `img/text/`, drawn from the
마롱또박일기 font (Bold for the name, Medium for headings) so they
look the same for every visitor. The font files are not in this repo (their
license doesn't allow redistributing them). To add or change a heading, edit
`TEXTS` in `tools/make_text_images.py` and run it with the fonts from your
computer; the usage is at the top of the script.

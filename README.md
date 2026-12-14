# Chaewon Yun — personal website

A static site with no build step, hosted on GitHub Pages.

## Updating

| What | Where |
| --- | --- |
| News and activities on the front page | `data.js` (newest first; each entry has `date`, `en`, `ko`) |
| About text | `about.html` |
| Short CV (default on the cv page) | `cv.html`, the `#cv-short` section |
| Long CV ("long cv" in the sidebar) | `cv/yun_cv_long.pdf`. Recompile your long `.tex` and replace this file, keeping the same name. |
| Colors, fonts, column width | the `:root` block at the top of `style.css` |

Bilingual text is written as pairs: `<span lang="en">…</span><span lang="ko">…</span>`.
The en/ko button shows one language and remembers the choice. `?lang=ko` in the URL also works.

## Preview locally

```bash
python3 -m http.server
```

Then open http://localhost:8000.

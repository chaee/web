# Chaewon Yun — personal website

A static site with no build step, hosted on GitHub Pages.

## Updating

| What | Where |
| --- | --- |
| News and activities on the front page | `data.js` (newest first; each entry has `date`, `en`, `ko`) |
| About text | `about.html` |
| CV | `cv.html` (add `cv.pdf` to the repo and uncomment the download link if you want one) |
| Colors, fonts, column width | the `:root` block at the top of `style.css` |

Bilingual text is written as pairs: `<span lang="en">…</span><span lang="ko">…</span>`.
The en/ko button shows one language and remembers the choice. `?lang=ko` in the URL also works.

## Preview locally

```bash
python3 -m http.server
```

Then open http://localhost:8000.

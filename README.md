# Chaewon Yun — personal website

A static site with no build step, hosted on GitHub Pages.

## Updating

| What | Where |
| --- | --- |
| News and activities (news page) | `data.js` (newest first; each entry has `date`, `en`, `ko`) |
| About text (the landing page) | `index.html` |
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
마롱또박일기 Medium font so they
look the same for every visitor. The font files are not in this repo (their
license doesn't allow redistributing them). To add or change a heading, edit
`TEXTS` in `tools/make_text_images.py` and run it with the fonts from your
computer; the usage is at the top of the script.

## Colour themes

The round button next to en/ko cycles the background through yellow, navy,
green and teal; the choice is remembered per visitor. Colours are defined at
the top of `style.css` (`html[data-theme=...]`) and listed in `THEMES` in `main.js`.

## About-page photo

Put images (jpg, png, gif, webp, avif) in `about-carousel/` and push; the about
page shows one at random on each visit. GitHub Pages' Jekyll build writes the
list of files into `about-carousel.json` automatically. In a local preview
(`python3 -m http.server`) that list isn't built, so no photo appears there.

## Blog posts

Each post is a Markdown file in `_posts/`, named `YYYY-MM-DD-short-name.md`.
`_drafts/example-post.md` shows all the Markdown you can use (links, lists,
images, quotes, …); it is never published. Copy it into `_posts/` to start a post.
It is published as `blog/YYYY-MM-DD-short-name.html`. The ◁ ▷ arrows on a post
go to the previous / next post by date.

```markdown
---
title: The time has come
title_ko: 드디어 때가 왔다          # optional; English title is used if missing
image: about-carousel/mpib.jpg     # optional photo, path from the site root
---

English text. Leave an empty line between paragraphs.
Links: [text](https://example.org)

<!--ko-->

한국어 본문 (optional; everything after <!--ko--> is the Korean version)
```

To put a blob icon next to a news or activities entry, add
`post: "YYYY-MM-DD-short-name",` to that entry in `data.js`.
Posts only appear on the live site (GitHub Pages builds them), not in a
`python3 -m http.server` preview.

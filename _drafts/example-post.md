---
# ───────────────────────────────────────────────────────────────────────────
# EXAMPLE POST: a cheat sheet for writing blog posts. It is NOT published:
# files in _drafts/ are never built by GitHub Pages.
#
# To write a real post: copy this file into _posts/ and rename it to
#   YYYY-MM-DD-short-name.md     e.g. _posts/2027-01-20-winter-school.md
# The date in the file name is the post date (and sets the ◁ ▷ order);
# the post appears at  blog/2027-01-20-winter-school.html
# To put a blob icon next to a news/activities entry, add to that entry in data.js:
#   post: "2027-01-20-winter-school",
#
# Lines starting with # inside these --- lines are comments.
# ───────────────────────────────────────────────────────────────────────────
title: An example post
title_ko: 예시 글                    # optional; the English title is used if missing
image: about-carousel/field.jpg      # optional photo in the left column (path from the site root)
image_alt: A field of wildflowers    # optional description of the photo, for screen readers
---

A normal paragraph. Lines next to each other
are joined into one paragraph.

Leave an empty line to start a new paragraph.
End a line with two spaces to force a line break  
like this.

## A heading

### A smaller heading

*Italic text*, **bold text**, and ***bold italic***.

## Links

- A link: [Max Planck Institute for Human Development](https://www.mpib-berlin.mpg.de/)
- A link to another post on this site (same folder): [The time has come](2026-12-14-the-time-has-come.html)
- A link to another page on this site: [my CV](../cv.html), [about](../), [news](../news.html)
- A link that opens in a new tab: [ravelry](https://www.ravelry.com/){:target="_blank"}
- A bare address shown as is: <https://ai-ethics.kr/>
- An email link: <yun@mpib-berlin.mpg.de>

## Lists

- A bullet point
- Another one
  - Indent with two spaces for a sub-point

1. A numbered list
2. Second item
3. Third item

## Quote

> A quotation, e.g. from a talk or a book.
> It can span several lines.

## Images inside the text

![What the picture shows](../about-carousel/lermoos.jpg)

Path note: inside the text, images and site pages need `../` in front,
because posts live one folder down, in blog/. The `image:` line at the top
does not need it.

## Code

Inline code looks like `python3 -m http.server`.

```
A code block:
keeps   spacing
and line breaks exactly.
```

## A line across

---

Text after a horizontal line. A footnote can go here.[^1]

[^1]: Footnotes appear at the bottom of the post.

<!--ko-->

여기부터는 한국어 버전입니다. `<!--ko-->` 아래의 모든 내용이 한국어 모드에서 보입니다.
없으면 한국어 모드에서도 영어 본문이 그대로 보입니다.

한국어에서도 같은 문법을 씁니다: *기울임*, **굵게**, [링크](https://ai-ethics.kr/).

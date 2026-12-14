#!/usr/bin/env python3
"""
Draw the site's handwritten headings as transparent SVG images.

The fonts (마롱또박일기 by THE SLOW MIND, all rights reserved) are NOT stored in this
repo; only the images they produce are. To change or add a heading, edit TEXTS
below and run, with the fonts from your computer:

    pip install fonttools uharfbuzz
    python3 tools/make_text_images.py --medium path/to/mr_neat_medium.ttf

Output: img/text/<id>.svg, plus img/text/manifest.json (sizes, used for the
<img width/height> attributes).
"""
import argparse
import html
import json
import os

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

INK = "#111"

# id: (font, text, letter-spacing in em)
TEXTS = {
    # name — 마롱또박일기 Medium (mr_neat_medium)
    "name-en": ("medium", "Chaewon Yun", 0.06),
    "name-ko": ("medium", "윤채원", 0.06),
    # page / column titles — 마롱또박일기 Medium (mr_neat_medium)
    "news-en": ("medium", "news", 0.2),
    "news-ko": ("medium", "소식", 0.2),
    "activities-en": ("medium", "activities", 0.2),
    "activities-ko": ("medium", "활동", 0.2),
    "about-en": ("medium", "about", 0.2),
    "about-ko": ("medium", "소개", 0.2),
    "cv": ("medium", "cv", 0.2),
    # section headings — 마롱또박일기 Medium
    "contact-en": ("medium", "contact", 0.04),
    "contact-ko": ("medium", "연락처", 0.04),
    "education-en": ("medium", "education", 0.04),
    "education-ko": ("medium", "학력", 0.04),
    "publications-en": ("medium", "publications", 0.04),
    "publications-ko": ("medium", "논문 및 출판", 0.04),
    "peerpubs-en": ("medium", "peer-reviewed publications", 0.04),
    "impressum-en": ("medium", "impressum", 0.2),
    "impressum-ko": ("medium", "법적 고지", 0.2),
    "privacy-en": ("medium", "privacy", 0.2),
    "privacy-ko": ("medium", "개인정보 처리방침", 0.2),
    "peerpubs-ko": ("medium", "동료 심사 논문", 0.04),
    "grants-en": ("medium", "grants, awards & funding", 0.04),
    "grants-ko": ("medium", "연구비 및 수상", 0.04),
    "experience-en": ("medium", "research & professional experience", 0.04),
    "experience-ko": ("medium", "경력", 0.04),
    "talks-en": ("medium", "selected invited talks & presentations", 0.04),
    "talks-ko": ("medium", "발표", 0.04),
    "service-en": ("medium", "peer review, science communication & training", 0.04),
    "service-ko": ("medium", "그 외", 0.04),
    # long cv section headings
    "position-en": ("medium", "current position", 0.04),
    "position-ko": ("medium", "현재", 0.04),
    "workexp-en": ("medium", "research & work experience", 0.04),
    "workexp-ko": ("medium", "경력", 0.04),
    "funding-en": ("medium", "third-party funding & scholarships", 0.04),
    "funding-ko": ("medium", "연구비 및 장학금", 0.04),
    "presentations-en": ("medium", "invited talks & conference presentations", 0.04),
    "presentations-ko": ("medium", "발표", 0.04),
    "scicomm-en": ("medium", "science communication", 0.04),
    "scicomm-ko": ("medium", "과학 커뮤니케이션", 0.04),
    "organisation-en": ("medium", "academic organisation & service", 0.04),
    "organisation-ko": ("medium", "학술 행사 조직 및 심사", 0.04),
    "trainings-en": ("medium", "trainings & activities", 0.04),
    "trainings-ko": ("medium", "교육 및 활동", 0.04),
    "languages-en": ("medium", "languages", 0.04),
    "languages-ko": ("medium", "언어", 0.04),
}


def shape(font_path, text):
    blob = hb.Blob.from_file_path(font_path)
    face = hb.Face(blob)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})
    return buf.glyph_infos, buf.glyph_positions


def layout(tt, font_path, text, tracking):
    """Return [(glyphName, x, y)] and total advance, in font units."""
    upm = tt["head"].unitsPerEm
    order = tt.getGlyphOrder()
    infos, positions = shape(font_path, text)
    x, out = 0, []
    for i, (info, pos) in enumerate(zip(infos, positions)):
        out.append((order[info.codepoint], x + pos.x_offset, pos.y_offset))
        x += pos.x_advance
        if i < len(infos) - 1:
            x += tracking * upm
    return out, x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--bold", help="마롱또박일기 bold (mr_neat_bold) .ttf; only needed if a TEXTS entry uses \"bold\"")
    ap.add_argument("--medium", required=True, help="마롱또박일기 medium (mr_neat_medium) .ttf")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "img", "text"))
    args = ap.parse_args()

    paths = {k: v for k, v in {"bold": args.bold, "medium": args.medium}.items() if v}
    fonts = {k: TTFont(p) for k, p in paths.items()}

    # lay everything out first, so every image can share one vertical box:
    # then 1em of image height means the same thing for every heading.
    laid, ymin, ymax = {}, 0, 0
    for key, (fk, text, tr) in TEXTS.items():
        tt = fonts[fk]
        gs = tt.getGlyphSet()
        glyphs, adv = layout(tt, paths[fk], text, tr)
        bp = BoundsPen(gs)
        for name, gx, gy in glyphs:
            gs[name].draw(TransformPen(bp, (1, 0, 0, 1, gx, gy)))
        if bp.bounds:
            ymin, ymax = min(ymin, bp.bounds[1]), max(ymax, bp.bounds[3])
        laid[key] = (fk, text, glyphs, adv, bp.bounds)

    pad = 10
    top, bottom = ymax + pad, ymin - pad          # font units, y up
    height = top - bottom
    os.makedirs(args.out, exist_ok=True)
    manifest = {"_box": {"top": top, "bottom": bottom, "upm": 1000}}

    for key, (fk, text, glyphs, adv, bounds) in laid.items():
        tt = fonts[fk]
        gs = tt.getGlyphSet()
        left = min(0, bounds[0]) - pad if bounds else 0
        right = max(adv, bounds[2]) + pad if bounds else adv
        width = right - left
        pen = SVGPathPen(gs)
        for name, gx, gy in glyphs:
            # flip y (SVG y goes down) and move into the viewBox
            gs[name].draw(TransformPen(pen, (1, 0, 0, -1, gx - left, top - gy)))
        d = pen.getCommands()
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.0f} {height:.0f}" '
            f'role="img" aria-label="{html.escape(text)}"><path fill="{INK}" d="{d}"/></svg>\n'
        )
        with open(os.path.join(args.out, key + ".svg"), "w") as f:
            f.write(svg)
        manifest[key] = {"text": text, "w": round(width), "h": round(height)}

    with open(os.path.join(args.out, "manifest.json"), "w") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(laid)} images; box top={top:.0f} bottom={bottom:.0f} "
          f"-> CSS height {height/1000:.3f}em, vertical-align {bottom/1000:.3f}em")


if __name__ == "__main__":
    main()

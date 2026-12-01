"""Generate the hero image for the ArcKit v6.26.0 release article.

Written for the person running the kitchen: the five steps ArcKit walks them
through to build their allergen matrix from their own labels, the two things
they can rely on, and the three other SFBB sheets the release adds. Same house
style and five-step layout as the v6.23.0 hero.

    uv run --with pillow python docs/articles/generate-hero-v6-26-allergen-matrix.py [output.png]

With no argument it writes the published hero's file name, so pass a path to
start a new design without overwriting a hero the maintainer has restyled.

The published hero is the maintainer's restyle of this design (1 December 2026). The restyling tool added three
tick lines beside the headline: "Check a dish's allergens", "Use your own labels" and "See what it does
not contain". The third was changed to "Say what it does not contain" before publishing, because every
"does not contain" is said by the person, never found by ArcKit.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# --- wording
VERSION = "ArcKit v6.26.0"
HEADLINE = ("Your allergen matrix,", "one dish at a time.")
SUBTITLE = "Each dish against the 14 allergens, from the labels you give it"
STEPS = (
    ("Name the", "dish", "And what goes", "into it"),
    ("Give it the", "labels", "Or a supplier\u2019s", "statement"),
    ("See what your", "labels name", "Each allergen,", "with its wording"),
    ("Say what it", "doesn\u2019t contain", "From the ones", "not found"),
    ("Agree the", "dish", "Shown to you", "whole first"),
)
FACTS = (
    "Every “contains” from what you give it",
    "Every “does not contain” said by you",
)
ALSO_TITLE = "Also new in your SFBB pack:"
ALSO_LIST = "cleaning schedule · suppliers and contacts · diary pages"
FOOT = "For small caterers in England and Wales. Experimental, and off until you enable it."
SMALL = "Not legal advice. The Food Standards Agency has not reviewed or endorsed it."
PUBLISHED = "2026-11-30-arckit-v6-26-allergen-matrix-for-caterers-hero.png"

# --- drawing
W, H = 1600, 900
BG = (13, 17, 23)
PANEL = (22, 27, 34)
LINE = (48, 54, 61)
TEXT = (230, 237, 243)
MUTED = (139, 148, 158)
GOLD = (234, 179, 8)
CYAN = (34, 211, 238)
GREEN = (52, 211, 153)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)


def font(size, bold=False):
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def fits(text, face, width):
    """Stop with the line named when wording is too wide for its space."""
    if d.textlength(text, font=face) > width:
        sys.exit(f"too wide for {width}px: {text!r}")
    return text


d.text((80, 44), VERSION, font=font(30, True), fill=GOLD)
d.text((80, 84), fits(HEADLINE[0], font(60, True), 1440), font=font(60, True), fill=TEXT)
d.text((80, 152), fits(HEADLINE[1], font(60, True), 1440), font=font(60, True), fill=TEXT)
d.text((80, 234), fits(SUBTITLE, font(30), 1440), font=font(30), fill=MUTED)

# Five steps, in the order you do them.
TOP = 300
WIDTH, GAP = 272, 20
COLOURS = (CYAN, GOLD, CYAN, GOLD, GREEN)
for i, (title1, title2, detail1, detail2) in enumerate(STEPS):
    x = 80 + i * (WIDTH + GAP)
    colour = COLOURS[i]
    d.rounded_rectangle((x, TOP, x + WIDTH, TOP + 262), radius=16, fill=PANEL, outline=colour, width=3)
    d.ellipse((x + 22, TOP + 22, x + 74, TOP + 74), fill=colour)
    d.text((x + 48, TOP + 48), str(i + 1), font=font(30, True), fill=BG, anchor="mm")
    inner = WIDTH - 40
    d.text((x + 22, TOP + 112), fits(title1, font(28, True), inner), font=font(28, True), fill=TEXT, anchor="lm")
    d.text((x + 22, TOP + 148), fits(title2, font(28, True), inner), font=font(28, True), fill=TEXT, anchor="lm")
    d.text((x + 22, TOP + 198), fits(detail1, font(26), inner), font=font(26), fill=TEXT, anchor="lm")
    d.text((x + 22, TOP + 230), fits(detail2, font(26), inner), font=font(26), fill=TEXT, anchor="lm")

# What you can rely on.
Y = 582
x = 80
for text, colour in zip(FACTS, (CYAN, GREEN)):
    d.rounded_rectangle((x, Y, x + 710, Y + 68), radius=14, fill=PANEL, outline=LINE, width=2)
    d.text((x + 355, Y + 34), fits(text, font(28, True), 670), font=font(28, True), fill=colour, anchor="mm")
    x += 730

# The other three sheets.
d.rounded_rectangle((80, 668, 1520, 732), radius=14, fill=PANEL, outline=LINE, width=2)
d.text((106, 700), ALSO_TITLE, font=font(28, True), fill=GOLD, anchor="lm")
taken = d.textlength(ALSO_TITLE, font=font(28, True)) + 18
d.text((106 + taken, 700), fits(ALSO_LIST, font(28), 1388 - taken), font=font(28), fill=TEXT, anchor="lm")

d.line((80, 754, 1520, 754), fill=LINE, width=2)
d.text((80, 770), fits(FOOT, font(28), 1440), font=font(28), fill=TEXT)
d.text((80, 816), fits(SMALL, font(28), 1440), font=font(28), fill=MUTED)

out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name(PUBLISHED)
img.save(out, optimize=True)
print(out)

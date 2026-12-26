"""Generate the hero image for the ArcKit 2026 year-in-review article.

The year in five figures, each dated in the article, in the same house style
and five-panel layout as the v6.27.0 heroes.

    uv run --with pillow python docs/articles/generate-hero-2026-year-in-review.py [output.png]

With no argument it writes the published hero's file name, so pass a path to
start a new design without overwriting a hero the maintainer has restyled.

The published hero is the maintainer's restyled version, which adds an icon
to each figure and a layered-architecture illustration top right.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# --- wording
VERSION = "ArcKit 2026 year in review"
HEADLINE = ("The open-source enterprise", "architecture toolkit\u2019s year.")
SUBTITLE = "From version 0.10 to 6.30: what shipped, what people read, who uses it"
STEPS = (
    ("223", "releases", "21 January to", "25 December"),
    ("236", "commands", "76 core, 160 in", "22 overlays"),
    ("8", "AI assistants", "Claude Code to", "Kimi Code CLI"),
    ("2,302", "GitHub stars", "Up from 13", "a year ago"),
    ("67", "articles", "Most read:", "2,400 reads"),
)
FACTS = (
    "Every document is a draft you review",
    "Nothing is sent to ArcKit",
)
ALSO_TITLE = "Overlays:"
ALSO_LIST = "EU \u00b7 France \u00b7 UAE \u00b7 US \u00b7 NHS \u00b7 TOGAF \u00b7 AI agents \u00b7 Home Office \u00b7 MoJ"
FOOT = "Free and MIT licensed. Runs in Claude Code, Codex CLI, GitHub Copilot and more."
SMALL = "Figures taken 26 December 2026; Medium reads 5 December 2026."
PUBLISHED = "2026-12-26-arckit-2026-year-in-review-enterprise-architecture-toolkit-hero.png"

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

# Five figures from the year.
TOP = 300
WIDTH, GAP = 272, 20
COLOURS = (CYAN, GOLD, CYAN, GOLD, GREEN)
for i, (title1, title2, detail1, detail2) in enumerate(STEPS):
    x = 80 + i * (WIDTH + GAP)
    colour = COLOURS[i]
    d.rounded_rectangle((x, TOP, x + WIDTH, TOP + 262), radius=16, fill=PANEL, outline=colour, width=3)
    inner = WIDTH - 40
    d.text((x + 22, TOP + 70), fits(title1, font(56, True), inner), font=font(56, True), fill=colour, anchor="lm")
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

# The commands.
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

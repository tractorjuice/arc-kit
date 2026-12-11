"""Generate the hero image for the ArcKit v6.27.0 Defra article.

Written for the team checking its service: the five steps the overlay walks
them through. Same house style and five-step layout as the v6.26.0 hero. It
carries no Defra logo or crest, says the overlay is unofficial, and asks Defra
teams to talk to AICE first, because Defra has not approved Claude Code
plugins for delivery work.

    uv run --with pillow python docs/articles/generate-hero-v6-27-defra-architecture-guardrails.py [output.png]

With no argument it writes the published hero's file name, so pass a path to
start a new design without overwriting a hero the maintainer has restyled.

The published hero is the maintainer's restyled version, which adds three
ticks: "102 guardrails", "Service-by-service" and "TDA drafts".
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# --- wording
VERSION = "ArcKit v6.27.0"
HEADLINE = ("Check your service against", "Defra\u2019s architecture guardrails.")
SUBTITLE = "From \u201cis AI right for this?\u201d to a draft for the Technical Design Authority"
STEPS = (
    ("Is AI the", "right answer?", "Or is there a", "simpler way?"),
    ("Adopt the", "principles", "In Defra\u2019s", "own words"),
    ("Check the", "service", "102 guardrails,", "phase by phase"),
    ("Check", "the AI", "Tools, data", "and agents"),
    ("Draft what", "you\u2019ll send", "Exceptions and", "TDA papers"),
)
FACTS = (
    "Shows the evidence for each result",
    "You check and send every draft",
)
ALSO_TITLE = "Eight commands:"
ALSO_LIST = "AI triage \u00b7 principles \u00b7 guardrails \u00b7 AI delivery, guardrails, agents \u00b7 exceptions \u00b7 TDA"
FOOT = "Defra teams: talk to Defra\u2019s AI team (AICE) first. Experimental, and off until you enable it."
SMALL = "Unofficial: not made, checked or endorsed by Defra."
PUBLISHED = "2026-12-11-arckit-v6-27-defra-architecture-guardrails-ai-toolkit-hero.png"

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

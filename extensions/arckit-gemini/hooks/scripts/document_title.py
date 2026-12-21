"""
The title of a Markdown document, for update-manifest.py.

Titles are published, and a comment in HTML, front matter or code can look like
one. This is a copy in Python of what extractFirstHeading() in
okf-frontmatter.mjs needs, with the same names, and the reasons are given there.
Change both together: tests/plugin/fixtures/title-cases.json holds them to the
same titles, and fixtures/markdown-cases.json to the same kinds of line.
"""

import re
from bisect import bisect_left, bisect_right
from itertools import islice, repeat

# What "\s" is in JavaScript. "." isn't a line or paragraph separator there.
SPACE = "\t\n\v\f\r \u00a0\u1680" + "".join(map(chr, range(0x2000, 0x200B))) + "\u2028\u2029\u202f\u205f\u3000\ufeff"
ANY = "[^\r\n\u2028\u2029]"
NOT_SPACE_RE = re.compile(f"[^{SPACE}]")

TITLE_RE = re.compile(f"#[{SPACE}]+([^{SPACE}]{ANY}*)")
INDENT_RE = re.compile(" *")
FENCE_RE = re.compile(r"(?:(`{3,})[^`]*|(~{3,}).*)\Z", re.S)
FENCE_RUNS = {"`": re.compile("`*"), "~": re.compile("~*")}
HEADING_RE = re.compile(r"#{1,6}(?= |\Z)")
UNDERLINE_RE = re.compile(r"(?:=+|-+) *\Z")
RULE_RE = re.compile(r"(?:(?:\* *){3,}|(?:_ *){3,}|(?:- *){3,})\Z")
ITEM_RE = re.compile(r"(?:[-+*]|([0-9]{1,9})[.)])(?= |\Z)")
DEEPEST = 100
STARTS = frozenset(">#`~<=-_*+0123456789")  # what a block can start with

HTML_BLOCKS = [
    (re.compile("<!--"), "html", "-->"),
    (re.compile(r"<\?"), "html", "?>"),
    (re.compile(r"<!\[CDATA\["), "html", "]]>"),
    (re.compile("<![a-z]", re.I | re.A), "html", ">"),
    (re.compile(r"<(?:pre|script|style|textarea)(?=[ >]|\Z)", re.I | re.A), "code",
     re.compile(r"</(?:pre|script|style|textarea)>", re.I | re.A)),
    (re.compile(
        r"</?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt"
        r"|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu"
        r"|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)"
        r"(?=[ >]|/>|\Z)", re.I | re.A), "html", None),
]
TAG_LINE_RE = re.compile(
    r"<(?:[a-z][a-z0-9-]*(?: +[a-z_:][a-z0-9_.:-]*(?: *= *(?:[^ \"'=<>`]+|'[^']*'|\"[^\"]*\"))?)* */?|/[a-z][a-z0-9-]* *)> *\Z",
    re.I | re.A)
CODE_TAG_RE = re.compile(r"<(/?)(pre|code)\b", re.A)

YAML_KEY_RE = re.compile(
    f"(?!(?:[-+]|[0-9]+[.)])[{SPACE}]|[*>`[]|__{ANY}*__|!(?:\\[|!!)|<(?!<)|&#?\\w+;|\\{{[{{%:])"
    f"(?:[{{?&!]|{ANY}*:(?:[{SPACE}]|\\Z))", re.A)
DIVIDER_RE = re.compile(r"(?:\| *)?:?-+:? *(?:\| *:?-+:? *)*(?:\| *)?\Z")
PIPE_RE = re.compile(r"\\?\|")
SHOWN_RE = re.compile(r"[^ \t\n]")  # what an empty line can't hold
WRAPPER_RE = re.compile(r"(`+|~+) *(markdown|md)?\Z", re.I | re.A)
CONTROL_RE = re.compile(
    f"(?:#{{1,6}}[{SPACE}]{ANY}*\\bDocument (?:Control|Information)[^a-z]*\\Z"
    f"|\\|[{SPACE}*]*Document ID[{SPACE}*]*\\|[^|]*[0-9])", re.I | re.A)

# What a browser does with HTML: see browser() in okf-frontmatter.mjs.
HIDING_TAGS = frozenset(["script", "style", "title", "iframe", "noembed", "noframes", "noscript", "template"])
TEXT_TAGS = frozenset(["style", "title", "iframe", "noembed", "noframes", "noscript", "textarea", "xmp"])
COMMENT_END_RE = re.compile("--!?>")
# What a viewer writes, and the reader doesn't give a browser, that can end a value in
# apostrophes or in quotation marks: see ENDS_VALUE in okf-frontmatter.mjs. Outside a
# value, all but space can end a tag.
ENDS_VALUE = {"'": re.compile("'|&(?:apos|#0*39|#[xX]0*27);"), '"': re.compile(r"[\[@]|<[A-Za-z]|<!--|://|www\.", re.I | re.A)}
SCRIPT_MARKS = [re.compile(r"<!--|</script[\t\n\f />]", re.I | re.A),
                re.compile(r"-->|</script[\t\n\f />]|<script[\t\n\f />]", re.I | re.A),
                re.compile(r"-->|</script[\t\n\f />]", re.I | re.A)]
TAG_NAME_RE = re.compile(r"[^\t\n\f />]*")
TAG_SPACE_RE = re.compile(r"[\t\n\f ]*")
ATTRIBUTE_RE = re.compile(r"[^\t\n\f />=]*")
UNQUOTED_RE = re.compile(r"[^\t\n\f >]*")
ALPHA_RE = re.compile("[A-Za-z]")
TEXT_ENDS = {name: re.compile(f"</{name}[\t\n\f />]", re.I | re.A) for name in TEXT_TAGS}


def count_cells(row):
    cells = re.sub(f"\\\\\\||[{SPACE.replace(' ', '')}]", "-", row).strip(" ")
    return 0 if cells == "|" else len(re.sub(r"^\||\|\Z", "", cells).split("|"))


def starts_table(names, divider):
    """Whether a table starts with two lines, which are in the same list or quotation and not indented as code is."""
    return (names.margin < 4 and divider.margin < 4
            and DIVIDER_RE.match(divider.inner) and count_cells(divider.inner) == count_cells(names.inner))


class Tag:
    """A tag that a browser is reading."""

    __slots__ = ("name", "end", "phase", "hides", "at")

    def __init__(self, name, end, phase, hides, at):
        self.name, self.end, self.phase, self.hides, self.at = name, end, phase, hides, at


class Browser:
    """Reads HTML as a browser does, a piece at a time, and keeps each stretch of the source that it doesn't show."""

    def __init__(self):
        self.hidden = []   # [start, end) of each
        self.start = -1    # where the stretch that is hidden now started, or -1
        self.state, self.depth, self.raw, self.escape, self.tag = "data", 0, "", 0, None
        self.place = self.after = None

    def hides(self):
        state = self.state
        return (self.depth > 0 or state in ("comment", "bogus", "script", "lost") or (state == "raw" and self.raw in HIDING_TAGS)
                or (state == "tag" and self.tag.hides))

    def hide(self, start, end):
        if end <= start or 0 <= self.start <= start:
            return
        hidden = self.hidden
        if hidden and hidden[-1][1] >= start:
            hidden[-1][1] = max(hidden[-1][1], end)
        else:
            hidden.append([start, end])

    def update(self, at):
        if self.hides():
            if self.start < 0:
                self.start = at
        elif self.start >= 0:
            start, self.start = self.start, -1
            self.hide(start, at)

    def emit(self, k):
        name, end = self.tag.name, self.tag.end
        self.tag, self.state = None, "data"
        if end:
            if name == "template" and self.depth:
                self.depth -= 1
        elif name == "script":
            self.state, self.escape = "script", 0
        elif name in TEXT_TAGS:
            self.state, self.raw = "raw", name
        elif name == "plaintext":
            self.state = "plain"
        elif name == "template":
            self.depth += 1
        self.update(self.after(k))
        return k + 1

    def read_tag(self, text, i):
        """A tag, from where it has got to."""
        tag = self.tag
        while i < len(text):
            phase = tag.phase
            if phase == "name":
                end = TAG_NAME_RE.match(text, i).end()
                tag.name += text[i:end].lower()
                i = end
                if i < len(text):
                    tag.phase = "before"
                    if tag.name in HIDING_TAGS:
                        tag.hides = True
                        self.update(tag.at)
            elif phase in ("before", "after"):  # before or after an attribute's name
                i = TAG_SPACE_RE.match(text, i).end()
                c = text[i:i + 1]
                if c == ">":
                    return self.emit(i)
                if not c:
                    break
                if c == "/":
                    tag.phase = "before"
                    i += 1
                elif c == "=" and phase == "after":
                    tag.phase = "value"
                    i += 1
                else:
                    if c == "=":
                        i += 1  # a name can start with one
                    tag.phase = "name="
            elif phase == "name=":  # an attribute's name
                i = ATTRIBUTE_RE.match(text, i).end()
                c = text[i:i + 1]
                if c == ">":
                    return self.emit(i)
                if not c:
                    break
                tag.phase = "value" if c == "=" else "before" if c == "/" else "after"
                i += 1
            elif phase == "value":
                i = TAG_SPACE_RE.match(text, i).end()
                c = text[i:i + 1]
                if c == ">":
                    return self.emit(i)
                if not c:
                    break
                if c in ("\"", "'"):
                    tag.phase = c
                    i += 1
                else:
                    tag.phase = "unquoted"
            elif phase in ("\"", "'"):
                end = text.find(phase, i)
                if end < 0:
                    return len(text)
                tag.phase = "quoted"
                i = end + 1
            elif phase == "unquoted":
                i = UNQUOTED_RE.match(text, i).end()
                if text[i:i + 1] == ">":
                    return self.emit(i)
                if i < len(text):
                    tag.phase = "before"
                    i += 1
            elif text[i] == ">":  # after a quoted value
                return self.emit(i)
            else:
                tag.phase = "before"
        return i

    def read(self, text):
        i = 0
        while i < len(text):
            state = self.state
            if state == "data":
                lt = text.find("<", i)
                if lt < 0:
                    return
                c = text[lt + 1:lt + 2]
                if text.startswith("<!--", lt):
                    shortest = 5 if text.startswith(">", lt + 4) else 6 if text.startswith("->", lt + 4) else 0  # "<!-->" and "<!--->"
                    if shortest:
                        self.hide(self.place(lt), self.after(lt + shortest - 1))
                    else:
                        self.state = "comment"
                        self.update(self.place(lt))
                    i = lt + (shortest or 4)
                elif c == "/" and text.startswith(">", lt + 2):
                    i = lt + 3
                elif c in ("!", "?") or (c == "/" and not ALPHA_RE.match(text, lt + 2)):
                    self.state = "bogus"  # a comment to the first ">"
                    self.update(self.place(lt))
                    i = lt + 2
                elif ALPHA_RE.match(text, lt + 2 if c == "/" else lt + 1):
                    self.tag = Tag("", c == "/", "name", False, self.place(lt))
                    self.state = "tag"
                    i = lt + (2 if c == "/" else 1)
                else:
                    i = lt + 1
            elif state == "tag":
                i = self.read_tag(text, i)
            elif state == "comment":
                end = COMMENT_END_RE.search(text, i)
                if not end:
                    return
                i = end.end()
                self.state = "data"
                self.update(self.after(i - 1))
            elif state == "bogus":
                end = text.find(">", i)
                if end < 0:
                    return
                i = end + 1
                self.state = "data"
                self.update(self.after(end))
            elif state == "raw":
                end = TEXT_ENDS[self.raw].search(text, i)
                if not end:
                    return
                self.tag = Tag(self.raw, True, "before", self.raw in HIDING_TAGS, self.place(end.start()))
                self.state = "tag"
                self.update(self.tag.at)
                i = end.start() + 2 + len(self.raw)
            elif state == "script":
                mark = SCRIPT_MARKS[self.escape].search(text, i)
                if not mark:
                    return
                found = mark[0].lower()
                if found == "<!--":
                    self.escape = 1
                    i = mark.start() + 2  # "<!-->" ends where it starts
                elif found == "-->":
                    self.escape = 0
                    i = mark.start() + 3
                elif found.startswith("<script"):
                    self.escape = 2
                    i = mark.start() + 7
                elif self.escape == 2:
                    self.escape = 1
                    i = mark.start() + 8
                else:
                    self.tag = Tag("script", True, "before", True, self.place(mark.start()))
                    self.state = "tag"
                    i = mark.start() + 8
            else:
                return  # after <plaintext>, all of it is text, and after the reader loses a tag, all of it is hidden

    def quiet(self):
        """Whether a tag that a viewer writes now would be one to a browser."""
        return self.state == "data" and self.depth == 0

    def feed_raw(self, text, base):
        self.place = lambda k: base + k
        self.after = lambda k: base + k + 1
        self.read(text)

    def feed_spans(self, text, at):
        self.place = at
        self.after = lambda k: at(k) + 1
        self.read(text)

    def feed_tag(self, text, at):
        if self.state == "data":
            return  # a tag that a viewer writes changes nothing there
        self.place = self.after = lambda k: at
        self.read(text)

    def end(self, at):
        """At the end of the document, a browser drops the tag that it is in."""
        if self.state == "tag" and not self.tag.hides and not self.depth:
            self.hide(self.tag.at, at)
        elif self.start >= 0:
            start, self.start = self.start, -1
            self.hide(start, at)

    def in_tag(self):
        """Whether the end of the document would drop the tag that it is in."""
        return self.state == "tag" and not self.tag.hides and not self.depth

    def lose(self, at=-1):
        """What a viewer writes in a tag, and the reader doesn't give a browser, can end it
        where the reader can't see: the rest is hidden, from the tag's start. Out of a tag,
        it is hidden from at, where what the reader can't follow starts."""
        if self.start < 0:
            self.start = self.tag.at if self.state == "tag" else at
        self.state, self.tag = "lost", None


# What CommonMark makes HTML of in a paragraph, a heading or a cell: see inlineHtml() in okf-frontmatter.mjs.
PUNCTUATION_RE = re.compile(r"[!-/:-@\[-`{-~]")
INLINE_RE = re.compile(r"[\\`<\[\]!]")
BACKTICKS_RE = re.compile("`+")
AUTOLINK_RE = re.compile(
    r"<(?:[A-Za-z][A-Za-z0-9.+-]{1,31}:[^\x00-\x20<>]*|[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?"
    r"(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)>")
INLINE_SPACE_RE = re.compile(r"[ \t]*(?:\n[ \t]*)?")  # spaces and tabs, and at most one line end
TAG_NAME_CHARS_RE = re.compile("[A-Za-z0-9-]*")
ATTRIBUTE_START_RE = re.compile("[A-Za-z_:]")
ATTRIBUTE_CHARS_RE = re.compile(r"[A-Za-z0-9_.:-]*")
UNQUOTED_VALUE_RE = re.compile("[^ \t\n\r\"'=<>`]*")


def tag_end(s, i):
    """Where a tag that CommonMark takes as HTML ends, if one starts at i, or -1."""
    j = i + 1
    closing = s.startswith("/", j)
    if closing:
        j += 1
    if not ALPHA_RE.match(s, j):
        return -1
    j = TAG_NAME_CHARS_RE.match(s, j).end()
    while not closing:
        before = j
        j = INLINE_SPACE_RE.match(s, j).end()
        if j == before or not ATTRIBUTE_START_RE.match(s, j):
            j = before
            break
        j = ATTRIBUTE_CHARS_RE.match(s, j).end()
        named = j
        j = INLINE_SPACE_RE.match(s, j).end()
        if not s.startswith("=", j):
            j = named
            continue
        j = INLINE_SPACE_RE.match(s, j + 1).end()
        quote = s[j:j + 1]
        if quote in ("\"", "'"):
            end = s.find(quote, j + 1)
            if end < 0:
                return -1
            j = end + 1
        else:
            end = UNQUOTED_VALUE_RE.match(s, j).end()
            if end == j:
                return -1
            j = end
    j = INLINE_SPACE_RE.match(s, j).end()
    if not closing and s.startswith("/", j):
        j += 1
    return j + 1 if s.startswith(">", j) else -1


def link_tail(s, i):
    """Where an inline link's address and title end, if they start at i, with "(", and whether it has a title."""
    j = INLINE_SPACE_RE.match(s, i + 1).end()
    if s.startswith(")", j):
        return j + 1, False
    if s.startswith("<", j):
        j += 1
        while not s.startswith(">", j):
            if j >= len(s) or s[j] in "<\n":
                return None
            if s[j] == "\\" and PUNCTUATION_RE.match(s, j + 1):
                j += 1
            j += 1
        j += 1
    else:
        start, opened = j, 0  # the brackets in it that no ")" has closed yet
        while j < len(s) and s[j] > " " and s[j] != "\x7f":
            if s[j] == "\\" and PUNCTUATION_RE.match(s, j + 1):
                j += 1
            elif s[j] == "(":
                opened += 1
                if opened > 32:
                    return None
            elif s[j] == ")":
                if not opened:
                    break
                opened -= 1
            j += 1
        if j == start or opened:
            return None
    titled = False
    before = j
    j = INLINE_SPACE_RE.match(s, j).end()
    if j > before and s[j:j + 1] in ("\"", "'", "("):
        close = ")" if s[j] == "(" else s[j]
        j += 1
        while not s.startswith(close, j):
            if j >= len(s) or (close == ")" and s[j] == "("):
                return None
            if s[j] == "\\" and PUNCTUATION_RE.match(s, j + 1):
                j += 1
            j += 1
        j += 1
        titled = True
        j = INLINE_SPACE_RE.match(s, j).end()
    return (j + 1, titled) if s.startswith(")", j) else None


def inline_html(s):
    """In the order that a viewer writes it: (start, end) of the text's own HTML, or (tag, place) of a link or picture."""
    events = []
    openers = []  # [at, image, event, active] of each "[" and "![" that a "]" can close
    runs = {}     # where each run of backticks of a length starts, and how far they're read
    for run in BACKTICKS_RE.finditer(s):
        runs.setdefault(len(run[0]), [[], 0])[0].append(run.start())
    ends = {}     # where each end mark is next

    def next_of(mark, start):
        at = ends.get(mark)
        if at is None or 0 <= at < start:
            at = ends[mark] = s.find(mark, start)
        return at

    def html_end(i):
        if s.startswith("!", i + 1):
            if s.startswith("<!--", i):
                if s.startswith(">", i + 4):
                    return i + 5
                if s.startswith("->", i + 4):
                    return i + 6
                end = next_of("-->", i + 4)
                return -1 if end < 0 else end + 3
            if s.startswith("<![CDATA[", i):
                end = next_of("]]>", i + 9)
                return -1 if end < 0 else end + 3
            if not ALPHA_RE.match(s, i + 2):
                return -1
            end = next_of(">", i + 3)
            return -1 if end < 0 else end + 1
        if s.startswith("?", i + 1):
            end = next_of("?>", i + 2)
            return -1 if end < 0 else end + 2
        return tag_end(s, i)

    i = 0
    while True:
        mark = INLINE_RE.search(s, i)
        if not mark:
            return events
        i = mark.start()
        c = s[i]
        if c == "\\":
            i += 2 if PUNCTUATION_RE.match(s, i + 1) else 1
        elif c == "`":
            j = BACKTICKS_RE.match(s, i).end()
            run = runs.get(j - i)
            if run:
                places = run[0]
                while run[1] < len(places) and places[run[1]] < j:
                    run[1] += 1
            i = run[0][run[1]] + (j - i) if run and run[1] < len(run[0]) else j
        elif c == "<":
            link = AUTOLINK_RE.match(s, i)
            if link:
                events.append(("<a href=\"x\">", i))
                events.append(("</a>", link.end() - 1))
                i = link.end()
                continue
            end = html_end(i)
            if end < 0:
                i += 1
            else:
                events.append((i, end))
                i = end
        elif c == "!":
            if s.startswith("[", i + 1):
                openers.append([i, True, len(events), True])
            i += 2 if s.startswith("[", i + 1) else 1
        elif c == "[":
            openers.append([i, False, len(events), True])
            i += 1
        else:  # "]"
            opener = openers.pop() if openers else None
            tail = link_tail(s, i + 1) if opener and opener[3] and s.startswith("(", i + 1) else None
            if not tail:
                i += 1
                continue
            title = " title=\"x\"" if tail[1] else ""
            if opener[1]:  # its words are its alt, which is no HTML
                del events[opener[2]:]
                events.append((f"<img src=\"x\" alt=\"x\"{title} />", opener[0]))
            else:
                events.insert(opener[2], (f"<a href=\"x\"{title}>", opener[0]))
                events.append(("</a>", i))
                for each in openers:
                    if not each[1]:
                        each[3] = False  # no link in a link
            i = tail[0]


class Line:
    """One line of a document. Only a heading has a level, and only a "# " one a title."""

    __slots__ = ("kind", "level", "title", "opens", "closes", "swallowed", "waits_on", "dropped")

    def __init__(self, kind, level=0, title=None, opens="", closes=False):
        self.kind, self.level, self.title, self.opens, self.closes = kind, level, title, opens, closes
        self.swallowed = False  # for a line of "```": whether a browser reads no code there
        self.waits_on = None    # the tag that, if the document ends in it, hides the rest of the line
        self.dropped = None     # what the line is then: its kind and its title


class Plain(dict):
    """The one record of each kind of line that has nothing else to it. Lines share it, as no record changes."""

    def __missing__(self, kind):
        self[kind] = Line(kind)
        return self[kind]


PLAIN = Plain()


def title_of(text):
    """The title in what a browser shows of a "# " heading, or None."""
    found = TITLE_RE.match(text)
    return found[1].strip(SPACE) if found else None


class Shape:
    """A line of a paragraph, as the start of a table needs it: its text, and how far in it is."""

    __slots__ = ("inner", "margin")

    def __init__(self, inner, margin):
        self.inner, self.margin = inner, margin


class Leaf:
    """The block that the next line can be part of."""

    def __init__(self, kind, first=0, until=None, depth=0, ends=None, raw=False):
        self.kind, self.first, self.until, self.depth, self.ends, self.raw = kind, first, until, depth, ends, raw
        self.tag = ""         # the code that the writer of a block of HTML has open in it
        self.spans = []       # a paragraph's lines: where each starts and ends, and whether it is code
        self.last = None      # a paragraph's line before: its text and how far in it is
        self.broken = False   # whether a browser reads a table's first row as no tag, or that row is code
        self.columns = self.rows = 0
        self.aligns = []


class Blocks:
    """The lines of a document, as readBlocks() in okf-frontmatter.mjs reads them, with a record of each in lines.

    The record of a line is decided once what a browser shows of it is known, which is when its
    block is given to the browser, except that the end of the document can still drop a tag that
    the browser is in. A line that this could hide waits on that tag, and finish() decides it.
    """

    def __init__(self, source):
        self.source = source
        self.texts = source.split("\n")
        self.lines = []
        self.page = Browser()
        self.around = []     # the quotations (None) and the list items ([width, empty]) that the line is in
        self.quotes = []     # where each quotation is in around
        self.lists = []      # the kind of list at each depth, while it goes on
        self.depth = 0       # how many of them go on in this line
        self.leaf = None     # the block that the next line can be part of
        self.overlay = None  # code in HTML that goes on after an empty line, to its end tag: (tag, depth)
        self.coded = False   # whether the line is in that code
        self.row = self.pos = 0  # the line being read, and where it starts in the source
        self.line, self.at, self.next = "", 0, 0  # the line, how much of it is read, and where its next text is
        self.last_ends = {}  # the last line with the end of each tag
        self.lowered = None
        self.still = None    # the record of an empty line that changed nothing, which the empty lines after it share
        self.titled = 0      # whether the line just read has a title: 1 if it's sure to, 2 if the end can change it
        self.first = None    # the first line that shows anything, once one is sure to
        self.maybe = []      # the lines before it that show something unless the end of the document hides it
        self.titles = []     # the records of the headings that can be titles, in order
        self.closing = []    # the lines that end a block of code
        self.pending = []    # the records that wait on a tag
        self.shared = {}     # the record of the lines of each kind that wait on a tag and have nothing else to them
        self.finished = False

    def indent(self):
        start = max(self.next, self.at)
        self.next = INDENT_RE.match(self.line, start).end() if start < len(self.line) else start
        return self.next - self.at

    def here(self):
        return self.pos if self.row < len(self.texts) else len(self.source)

    def row_end(self):
        return self.pos + len(self.texts[self.row])

    def index_at(self, col):
        """Where a column of the line is in the source: the first character at or after it."""
        text = self.texts[self.row]
        if "\t" not in text:
            return self.pos + min(col, len(text))
        c = 0
        for k, char in enumerate(text):
            if c >= col:
                return self.pos + k
            c = c + 4 - c % 4 if char == "\t" else c + 1
        return self.pos + len(text)

    def keep_lists(self, depth):
        """The lists to depth, as setting an array's length in JavaScript leaves them."""
        lists = self.lists
        if len(lists) > depth:
            del lists[depth:]
        else:
            lists.extend([None] * (depth - len(lists)))

    # The records

    def note(self, row, record):
        """Keeps the first line that shows anything, and those before it that may."""
        if self.first is None and record.kind and record.kind != "comment":
            if record.waits_on is None:
                self.first = row
            else:
                self.maybe.append(row)

    def add(self, record):
        """Adds the record of the line, which is known."""
        if self.coded and record.kind != "code":
            record = PLAIN["code"]
        self.lines.append(record)
        self.note(len(self.lines) - 1, record)
        return record

    def settle(self, row, record):
        """Gives a line that was waiting for its block to be read its record."""
        if self.lines[row] is not record:
            self.lines[row] = record
        self.note(row, record)

    def waiting(self, record, tag, kind, title=None):
        record.waits_on, record.dropped = tag, (kind, title)
        self.pending.append(record)
        return record

    def shared_waiting(self, tag, kind):
        """The record of the lines of a kind that the end of the document hides if it ends in tag."""
        key = (tag, kind)
        if key not in self.shared:
            self.shared[key] = self.waiting(Line(kind), tag, "comment")
        return self.shared[key]

    def open_tag(self):
        """The tag that a browser is in, if the end of the document would drop it with all after it."""
        return self.page.tag if self.page.in_tag() else None

    def recent(self, start):
        """Where the stretches that a browser hides start to end after start."""
        hidden = self.page.hidden
        k = len(hidden)
        while k and hidden[k - 1][1] > start:
            k -= 1
        return k

    def shown(self, spans, until=None, cut=None):
        """What a browser shows of each (start, end), in order, as far as is known now.

        What it hides now goes on past them, and so does anything from until on. cut is a
        stretch that no viewer shows."""
        page, source = self.page, self.source
        if page.start >= 0:
            until = page.start if until is None else min(until, page.start)
        hidden, k = page.hidden, self.recent(spans[0][0])
        if cut is not None:
            hidden, k = sorted(hidden[k:] + [cut]), 0
        texts = []
        for start, end in spans:
            while k < len(hidden) and hidden[k][1] <= start:
                k += 1
            stop = end if until is None else min(end, max(start, until))
            pieces, p, j = [], start, k
            while j < len(hidden) and hidden[j][0] < stop:
                if hidden[j][0] > p:
                    pieces.append(source[p:hidden[j][0]])
                p = max(p, hidden[j][1])
                j += 1
            if p < stop:
                pieces.append(source[p:stop])
            texts.append("".join(pieces))
        return texts

    def hidden_at(self, p):
        """Whether a browser hides what is at p. What it hides at the end stops there, so nothing at the end is hidden."""
        page = self.page
        if 0 <= page.start <= p < len(self.source):
            return True
        hidden = page.hidden
        k = len(hidden)
        while k and hidden[k - 1][1] > p:
            k -= 1
            if hidden[k][0] <= p:
                return True
        return False

    def settle_texts(self, items, kind="text", cut=None):
        """Decides lines that are text, or a comment where a browser shows nothing: (row, start, end, coded) of each."""
        page, source = self.page, self.source
        tag = self.open_tag()
        if cut is None and tag is None and page.start < 0 and self.recent(items[0][1]) == len(page.hidden):
            for row, start, end, coded in items:  # nothing there is hidden
                self.settle(row, PLAIN["code" if coded else kind if NOT_SPACE_RE.search(source, start, end) else "comment"])
            return
        spans = [(start, end) for _, start, end, _ in items]
        kept = self.shown(spans, cut=cut)
        lost = self.shown(spans, until=tag.at, cut=cut) if tag is not None else kept
        for (row, _, _, coded), keep, drop in zip(items, kept, lost):
            if coded:
                record = PLAIN["code"]
            elif not NOT_SPACE_RE.search(keep):
                record = PLAIN["comment"]
            elif drop is keep or NOT_SPACE_RE.search(drop):
                record = PLAIN[kind]
            else:
                record = self.shared_waiting(tag, kind)
            self.settle(row, record)

    # The blocks

    def trim(self, keep):
        """Ends the lists and quotations from keep on."""
        around, page = self.around, self.page
        while len(around) > keep:
            if around.pop() is None:
                self.quotes.pop()
                page.feed_tag("</blockquote>", self.here())
            else:
                page.feed_tag("</li>", self.here())

    def start_block(self):
        self.close()
        self.trim(self.depth)
        self.keep_lists(self.depth)

    def unfed(self, text, start=0, end=None):
        """Text, code or a link's address, which a viewer writes and the browser isn't given: in a tag, it can end the tag."""
        page = self.page
        if page.state == "tag" and ENDS_VALUE.get(page.tag.phase, NOT_SPACE_RE).search(text, start, len(text) if end is None else end):
            self.lose()

    def named(self):
        """A heading, or code with no language: the site's viewer writes its tag with a value in quotation marks, and other viewers with none."""
        if self.page.state == "tag" and self.page.tag.phase == '"':
            self.lose()

    def lose(self, at=-1):
        """The reader can't follow the tag that a browser is in: the rest is hidden, from its start, as if the document ended in it.
        Out of a tag, it is hidden from at."""
        tag = self.open_tag()
        self.page.lose(at)
        for record in self.pending if tag is not None else ():
            if record.waits_on is tag:
                record.kind, record.title = record.dropped

    def defines(self, spans):
        """Where text that can be a link's definition, which no viewer writes, or a footnote, which GitHub writes
        at the end of the page, starts, or -1. Its HTML and its tags change nothing where the browser shows text
        before them and after each piece of HTML. Anywhere else the reader can't tell what the browser is in."""
        start = spans[0][0]
        return start if self.source.startswith("[", start) else -1

    def unsure(self, at):
        if at >= 0 and not self.page.quiet():
            self.lose(at)

    def feed_text(self, pieces, at=-1):
        """Gives the browser what a viewer writes for text that runs over lines: (start, end) in each, and if it
        can be a definition, where that starts."""
        source = self.source
        s = "\n".join(source[start:end] for start, end in pieces)
        events = inline_html(s)
        if not events:
            return self.unfed(s)
        bases, p = [], 0  # where each piece starts in s
        for start, end in pieces:
            bases.append(p)
            p += end - start + 1

        def source_of(q):
            k = bisect_right(bases, q) - 1
            return pieces[k][0] + q - bases[k]

        page, p = self.page, 0  # how much of s is given
        for event in events:
            tag = isinstance(event[0], str)
            self.unfed(s, p, event[1] if tag else event[0])
            if tag:
                page.feed_tag(event[0], source_of(event[1]))
            else:
                start = event[0]
                page.feed_spans(s[start:event[1]], lambda k, start=start: source_of(start + k))
            self.unsure(at)
            p = event[1]
        self.unfed(s, p)

    def close_paragraph(self, first, spans):
        """Gives the browser a paragraph, and decides its lines: (start, end, coded) of each, from row first."""
        if not spans:
            return
        at = self.defines(spans)
        self.unsure(at)
        in_item = bool(self.around) and self.around[-1] is not None  # as in a list with no empty line in it
        page = self.page
        if not in_item:
            page.feed_tag("<p>", spans[0][0])
        self.feed_text([(start, end) for start, end, _ in spans], at)
        if not in_item:
            page.feed_tag("</p>", spans[-1][1])
        self.settle_texts([(first + i, start, end, coded) for i, (start, end, coded) in enumerate(spans)])

    def close(self):
        """The end of a block, which is where a viewer writes what was in it."""
        was, self.leaf = self.leaf, None
        if was is None:
            return
        if was.kind == "text":
            self.close_paragraph(was.first, was.spans)
        elif was.kind == "table":
            self.page.feed_tag("</tbody></table>" if was.rows else "</table>", self.here())
        elif (was.kind == "code" and not was.raw) or was.kind == "indented":
            self.page.feed_tag("</code></pre>", self.here())

    def ends_fence(self, mark, margin=3):
        line, start = self.line, self.next
        end = FENCE_RUNS[mark[0]].match(line, start).end() if start < len(line) else start
        return start - self.at <= margin and end - start >= len(mark) and not line[end:].strip(" ")

    def cells_of(self, start, end):
        """A table's cells: (start, end) of each, between the "|" that aren't after a "\\"."""
        text = self.source[start:end]
        found = NOT_SPACE_RE.search(text)
        first = found.start() if found else len(text)
        last = max(first, len(text.rstrip(SPACE)))
        pipes = [pipe.start() for pipe in PIPE_RE.finditer(text, 0, last) if pipe[0] == "|" and pipe.start() >= first]
        if pipes and pipes[0] == first:
            first += 1
            pipes.pop(0)
        if pipes and pipes[-1] == last - 1:
            last -= 1
            pipes.pop()
        cells = []
        for pipe in pipes + [last]:
            cells.append((start + first, start + pipe))
            first = pipe + 1
        return cells

    def feed_cells(self, start, end, cell):
        """Gives the browser a row's cells. Whether a browser reads each as one, and the cells past the last column."""
        leaf, page, source = self.leaf, self.page, self.source
        cells = self.cells_of(start, end)
        quiet = True
        for c in range(leaf.columns):
            first, last = cells[c] if c < len(cells) else (end, end)
            quiet = quiet and page.quiet()
            page.feed_tag(f"<{cell} align=\"x\">" if c < len(leaf.aligns) and leaf.aligns[c] else f"<{cell}>", first)
            words = source[first:last]
            found = NOT_SPACE_RE.search(words)
            inner, outer = first + (found.start() if found else len(words)), first + len(words.rstrip(SPACE))
            if inner < outer:
                self.feed_text([(inner, outer)])
            page.feed_tag(f"</{cell}>", last)
        if len(cells) > leaf.columns:  # no viewer shows these, nor the "|" before them
            return quiet, [cells[leaf.columns][0] - 1, cells[-1][1]]
        return quiet, None

    def open_table(self, names, header, divider):
        """A table, whose first row and line of dashes are the last two lines read: (start, end, coded) of each."""
        page = self.page
        self.leaf = table = Leaf("table")
        table.columns = count_cells(names.inner)
        table.aligns = [":" in self.source[start:end] for start, end in self.cells_of(divider[0], divider[1])]
        quiet = page.quiet()
        page.feed_tag("<table><thead>", header[0])
        quiet = quiet and page.quiet()
        page.feed_tag("<tr>", header[0])
        cells_quiet, cut = self.feed_cells(header[0], header[1], "th")
        page.feed_tag("</tr></thead>", header[1])
        table.broken = not (cells_quiet and quiet) or header[2]
        row = self.row - 1
        for at, (start, end, coded), kind, cut_of in ((row, header, "text", cut), (row + 1, divider, "table", None)):
            if coded:
                self.settle(at, PLAIN["code"])
            elif table.broken:
                self.settle_texts([(at, start, end, False)], cut=cut_of)
            else:  # to this copy, the names of the columns are text
                self.settle(at, PLAIN[kind])

    def add_row(self):
        leaf, page = self.leaf, self.page
        start, end = self.index_at(self.next), self.row_end()
        if not leaf.rows:
            page.feed_tag("<tbody>", start)
        leaf.rows += 1
        quiet = page.quiet()
        page.feed_tag("<tr>", start)
        cells_quiet, cut = self.feed_cells(start, end, "td")
        page.feed_tag("</tr>", end)
        if self.coded or not (leaf.broken or not (cells_quiet and quiet)):
            return self.add(PLAIN["table"])
        self.lines.append(PLAIN["text"])
        return self.settle_texts([(self.row, start, end, False)], cut=cut)

    def feed_line(self):
        start = self.index_at(self.at)
        self.page.feed_raw(self.source[start:self.row_end()] + "\n", start)

    def add_html(self):
        inside, line = self.leaf, self.line
        start, blank = self.index_at(self.next), self.next >= len(line)
        self.feed_line()
        if inside.until and inside.until in line[self.at:]:
            self.leaf = None  # its end mark ends it
        if inside.ends is not None:  # code in Markdown, in HTML, isn't code to a viewer, but it's meant as code
            if inside.ends():
                inside.ends = None
            return self.add(PLAIN["code"])
        fence = None if inside.tag else FENCE_RE.match(line, self.next)
        if fence:
            inside.ends = lambda mark=fence[1] or fence[2]: self.ends_fence(mark, float("inf"))
            return self.add(PLAIN["code"])
        is_code = bool(inside.tag)
        text = self.texts[self.row] if is_code else self.shown([(self.pos, self.row_end())])[0]
        for closing, name in CODE_TAG_RE.findall(text.lower()):
            if not closing:
                inside.tag = inside.tag or name
            elif name == inside.tag:
                inside.tag = ""
        if is_code or self.coded:
            return self.add(PLAIN["code"])
        end = self.row_end()
        if blank:  # it shows nothing, but it stands where a comment can be
            tag = self.open_tag()
            if self.hidden_at(end):
                return self.add(PLAIN["comment"])
            if tag is None or tag.at > end or end >= len(self.source):
                return self.add(PLAIN["html"])
            return self.add(self.shared_waiting(tag, "html"))
        self.lines.append(PLAIN["html"])
        return self.settle_texts([(self.row, start, end, False)], "html")

    def closes_later(self, tag):
        """An empty line ends a block of HTML, but not the code that its writer has open in it."""
        if tag not in self.last_ends:
            if self.lowered is None:
                self.lowered = self.source.lower()
            at = self.lowered.rfind(f"</{tag}")
            self.last_ends[tag] = -1 if at < 0 else self.lowered.count("\n", 0, at)
        return self.last_ends[tag] > self.row

    def add_atx(self, level):
        self.start_block()
        page, start, end = self.page, self.index_at(self.next), self.row_end()
        words = self.index_at(INDENT_RE.match(self.line, self.next + level).end())
        swallowed = not page.quiet()
        self.named()
        page.feed_tag(f"<h{level}>", words)
        self.feed_text([(words, end)])
        page.feed_tag(f"</h{level}>", end)
        if self.coded:
            return self.add(PLAIN["code"])
        if swallowed:  # a browser reads no heading, only what it shows of the line
            self.lines.append(PLAIN["text"])
            return self.settle_texts([(self.row, start, end, False)])
        if level != 1 or self.texts[self.row][:1] != "#":
            return self.add(Line("heading", level=level))
        record = Line("heading", level=1, title=title_of(self.shown([(self.pos, end)])[0]))
        tag = self.open_tag()
        if tag is not None:
            lost = title_of(self.shown([(self.pos, end)], until=tag.at)[0])
            if lost != record.title:
                self.waiting(record, tag, "heading", lost)
        self.titles.append(record)
        self.titled = 2 if record.waits_on is not None else 1 if record.title else 0
        return self.add(record)

    def add_fence(self, rest, mark):
        self.start_block()
        record = Line("code", opens=rest)
        record.swallowed = not self.page.quiet()
        info = rest[len(mark):].strip(SPACE)
        if not info:
            self.named()
        self.page.feed_tag("<pre><code class=\"language-x\">" if info else "<pre><code>", self.index_at(self.next))
        self.unfed(info)
        self.leaf = Leaf("code", ends=lambda text, mark=mark: self.ends_fence(mark))
        return self.add(record)

    def add_setext(self, level):
        leaf, self.leaf = self.leaf, None  # its lines are the heading's words
        page, spans = self.page, leaf.spans
        at = self.defines(spans)
        self.unsure(at)
        swallowed = not page.quiet()
        self.named()
        page.feed_tag(f"<h{level}>", spans[0][0])
        self.feed_text([(start, end) for start, end, _ in spans], at)
        page.feed_tag(f"</h{level}>", spans[-1][1])
        self.start_block()
        items = [(leaf.first + i, start, end, coded) for i, (start, end, coded) in enumerate(spans)]
        if swallowed:
            self.settle_texts(items)
            return self.add(PLAIN["comment"])
        for row, _, _, coded in items:  # to this copy, a heading's words are text
            self.settle(row, PLAIN["code" if coded else "text"])
        return self.add(Line("heading", level=level))

    def snapshot(self):
        """What an empty line can change."""
        leaf, page = self.leaf, self.page
        tag = page.tag
        return (len(self.around), leaf, leaf and leaf.tag, leaf and leaf.ends, self.overlay,
                page.state, page.depth, page.raw, page.escape, page.start, tag, tag and tag.phase)

    def read(self, text):
        empty = not text.strip(" \t")
        if empty and self.still is not None and self.row < len(self.texts) - 1:
            self.lines.append(self.still)  # like the line before, it can't be the first that shows anything
            self.titled = 0
        else:
            before = self.snapshot() if empty else None
            self.read_line(text)
            # What an empty line does depends only on what is open, so once one has changed
            # nothing, the empty lines after it are the same as it.
            self.still = self.lines[-1] if empty and self.snapshot() == before else None
        self.row += 1
        self.pos += len(text) + 1

    def take_empty_lines(self, rest):
        """Adds the run of empty lines that starts with the one just taken from rest, and takes the rest of the run from it."""
        shown = SHOWN_RE.search(self.source, self.pos)
        if shown is None:  # all but the last line, which is read as it is
            run = len(self.texts) - 1 - self.row
            self.pos = len(self.source) - len(self.texts[-1])
        else:
            run = self.source.count("\n", self.pos, shown.start())
            self.pos = self.source.rfind("\n", self.pos, shown.start()) + 1
        self.lines.extend(repeat(self.still, run))
        self.row += run
        self.titled = 0
        next(islice(rest, run - 1, run - 1), None)

    def read_line(self, text):
        self.titled = 0
        line = self.line = text.expandtabs(4) if "\t" in text else text
        self.at = self.next = 0
        around = self.around
        count, depth = len(around), 0
        while depth < count:
            item = around[depth]
            margin = self.indent()
            if item is None:
                if margin > 3 or not line.startswith(">", self.next):
                    break
                self.at = self.next + (2 if line.startswith(" ", self.next + 1) else 1)
            elif self.next < len(line):
                if margin < item[0]:
                    break
                item[1] = False
                self.at += item[0]
            elif item[1]:
                break
            else:  # nothing is left of the line: it goes on in each list item, to a quotation or an empty item
                k = bisect_left(self.quotes, depth)
                depth = self.quotes[k] if k < len(self.quotes) else count - 1 if around[-1][1] else count
                break
            depth += 1
        self.depth = depth
        self.indent()
        leaf = self.leaf
        if (leaf is None or leaf.kind != "text") and depth < count:  # only a paragraph can go on outside its list or quotation
            self.close()
            self.trim(depth)
        self.coded = False
        if self.overlay is not None:
            if depth < self.overlay[1]:
                self.overlay = None
            else:
                self.coded = True
                if f"</{self.overlay[0]}" in text.lower():
                    self.overlay = None
        leaf = self.leaf
        if leaf is not None and leaf.kind == "code":
            closes = leaf.ends(text)
            if closes:
                self.closing.append(self.row)
            self.add(Line("code", closes=True) if closes else PLAIN["code"])
            if leaf.raw:
                self.feed_line()
            elif not closes:
                self.unfed(line, self.at)
            if closes:
                self.close()
            return None
        if leaf is not None and leaf.kind == "html" and (leaf.until or self.next < len(line)):
            return self.add_html()

        # The blocks that start in this line
        while self.indent() < 4 and self.next < len(line) and line[self.next] in STARTS:
            rest = line[self.next:]
            c, leaf = rest[0], self.leaf
            in_text = leaf is not None and leaf.kind == "text" and self.depth == len(around)

            if c == ">":
                if self.depth == DEEPEST:
                    break
                self.close()
                self.trim(self.depth)
                self.keep_lists(self.depth)
                self.depth += 1
                self.page.feed_tag("<blockquote>", self.index_at(self.next))
                self.quotes.append(len(around))
                around.append(None)
                self.at = self.next + (2 if rest[1:2] == " " else 1)
                continue
            hashes = HEADING_RE.match(rest) if c == "#" else None
            if hashes:
                return self.add_atx(hashes.end())
            fence = FENCE_RE.match(rest) if c in "`~" else None
            if fence:
                return self.add_fence(rest, fence[1] or fence[2])
            if c == "<":
                found = next(((kind, end) for begins, kind, end in HTML_BLOCKS if begins.match(rest)), None)
                if found is None and (leaf is None or leaf.kind != "text") and TAG_LINE_RE.match(rest):
                    found = ("html", None)
                if found is not None and found[0] == "code":
                    self.start_block()
                    self.add(PLAIN["code"])
                    self.feed_line()
                    if not found[1].search(rest):
                        self.leaf = Leaf("code", ends=lambda later, end=found[1]: bool(end.search(later)), raw=True)
                    return None
                if found is not None:
                    self.close()
                    self.trim(self.depth)
                    self.keep_lists(self.depth)
                    self.leaf = Leaf("html", first=self.row, until=found[1], depth=self.depth)
                    return self.add_html()
            if in_text and c in "=-" and UNDERLINE_RE.match(rest):
                return self.add_setext(1 if c == "=" else 2)
            if c in "*_-" and RULE_RE.match(rest):
                self.start_block()
                self.page.feed_tag("<hr />", self.index_at(self.next))
                return self.add(PLAIN["rule"])
            item = ITEM_RE.match(rest)
            if item is None:
                break
            empty = not rest[item.end():].strip(" ")
            number = int(item[1]) if item[1] else 1
            if self.depth == DEEPEST or (in_text and (empty or number != 1)):
                break
            self.close()
            self.trim(self.depth)
            mark = rest[0] if item[1] is None else rest[item.end() - 1]
            depth = self.depth
            if (self.lists[depth] if depth < len(self.lists) else None) != mark and number != 1:
                self.page.feed_tag("<ol start=\"x\">", self.index_at(self.next))
            self.keep_lists(depth)
            self.lists.append(mark)
            self.page.feed_tag("<li>", self.index_at(self.next))
            marked = self.next - self.at + item.end()
            self.at = self.next + item.end()
            gap = self.indent()
            width = 1 if empty or gap > 4 else gap
            self.depth += 1
            around.append([marked + width, empty])
            self.at += width

        leaf = self.leaf
        if self.next >= len(line):  # an empty line
            tag = leaf.tag if leaf is not None and leaf.kind == "html" else ""
            if leaf is None or leaf.kind != "indented":
                self.close()
            if tag and self.closes_later(tag):
                self.overlay = (tag, leaf.depth)
            self.trim(self.depth)
            return self.add(PLAIN[""])
        if self.next - self.at > 3 and (leaf is None or leaf.kind != "text"):
            if leaf is not None and leaf.kind == "table":
                self.close()
            if self.leaf is None:
                self.keep_lists(self.depth)
                self.named()
                self.page.feed_tag("<pre><code>", self.index_at(self.at))
                self.leaf = Leaf("indented", first=self.row)
            self.unfed(line, self.at)
            return self.add(PLAIN["code"])
        if leaf is not None and leaf.kind == "table":
            return self.add_row()
        if leaf is None or leaf.kind != "text":
            self.close()
            self.keep_lists(self.depth)
            self.leaf = leaf = Leaf("text", first=self.row)
        names = leaf.last
        # Without the marks of the lists and quotations around it
        leaf.last = Shape(line[self.next:], float("inf") if self.depth < len(around) else self.next - self.at)
        leaf.spans.append((self.index_at(self.next), self.row_end(), self.coded))
        self.lines.append(PLAIN["code" if self.coded else "text"])  # until the paragraph is read
        if leaf.first == self.row or not starts_table(names, leaf.last):
            return None
        spans = leaf.spans
        self.close_paragraph(leaf.first, spans[:-2])  # the paragraph above it
        return self.open_table(names, spans[-2], spans[-1])

    def finish(self):
        """Ends the document, and decides the lines that wait on the tag that it ends in."""
        if self.finished:
            return
        self.finished = True
        self.close()
        self.trim(0)
        dropped = self.open_tag()
        for record in self.pending:
            if record.waits_on is dropped:
                record.kind, record.title = record.dropped

    def first_shown(self):
        """The first line that shows anything, or None."""
        return next((row for row in self.maybe if self.lines[row].kind not in ("", "comment")), self.first)

    def wrapper(self):
        """The mark of the block of code that the document can be in."""
        first = self.first_shown()
        if first is None or self.lines[first].swallowed:  # a browser reads no code there
            return None
        return WRAPPER_RE.match(self.lines[first].opens.rstrip(SPACE))

    def title(self):
        """The first title, or None. It stops there, unless the document can be in a block of code, or its end can change that title."""
        rest, looking = iter(self.texts), True
        for text in rest:
            if self.still is not None and self.row < len(self.texts) - 1 and not text.strip(" \t"):
                self.take_empty_lines(rest)  # each is the same as the empty line before
                continue
            self.read(text)
            if looking and self.titled:
                looking = False
                if self.titled == 1 and not self.wrapper():
                    break
        self.finish()
        return next((record.title for record in self.titles if record.title), None)


def without_frontmatter(text):
    block = re.match(r"---[ \t]*\n(?:(.*?)\n)??(?:[ \t]*---|\.\.\.)[ \t]*(?:\n|\Z)", text, flags=re.S)
    if not block:
        return text
    inside = block[1] or ""
    lines = [line.strip(SPACE) for line in inside.split("\n")]
    first = next((line for line in lines if line and not line.startswith("#")), "")
    is_yaml = YAML_KEY_RE.match(first) and not re.search("(?:\\A|[\n\u2028\u2029])\\|", inside)
    return text[block.end():] if is_yaml else text


def document_in_code(source, blocks):
    opens = blocks.wrapper()
    if not opens:
        return None
    first = blocks.first_shown()
    texts = source.split("<!-- arckit-provenance:start -->", 1)[0].rstrip(SPACE).split("\n")[first + 1:]

    last, its_end, inside = len(texts) - 1, -1, ""  # inside: the mark of the code in the block that the line is in
    for i, text in enumerate(text.strip(SPACE) for text in texts):
        fence = FENCE_RE.match(text)
        mark = (fence[1] or fence[2]) if fence else ""
        if mark == text and mark.startswith(opens[1]) and inside[:1] != opens[1][0]:
            its_end = i  # also after a lone mark of the other kind
            break
        if not inside or (mark == text and mark.startswith(inside)):
            inside = "" if inside else mark
    closing = next((row for row in blocks.closing if row > first), None)
    end = -1 if closing is None else closing - first - 1  # in Markdown
    if end < 0 or end >= last or its_end == last:
        is_document = bool(opens[2]) or any(map(CONTROL_RE.match, texts))
    else:
        is_document = any(map(CONTROL_RE.match, texts[:end])) and not any(
            line.level == 1 or (line.kind not in ("code", "comment") and CONTROL_RE.match(written))
            for line, written in zip(blocks.lines[first + end + 2:first + last + 2], blocks.texts[first + end + 2:]))
    return "\n".join(texts) if is_document else None


def extract_first_heading(content):
    source = without_frontmatter(re.sub("\r\n?", "\n", re.sub("\\A\ufeff", "", content or "")))
    blocks = Blocks(source)
    title = blocks.title()
    inside = document_in_code(source, blocks)
    return title if inside is None else Blocks(without_frontmatter(inside)).title()

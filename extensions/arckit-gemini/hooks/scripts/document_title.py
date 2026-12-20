"""
The title of a Markdown document, for update-manifest.py.

Titles are published, and a comment in HTML, front matter or code can look like
one. This is a copy in Python of what extractFirstHeading() in
okf-frontmatter.mjs needs, with the same names, and the reasons are given there.
Change both together: tests/plugin/fixtures/title-cases.json holds them to the
same titles.
"""

import re
from itertools import islice, repeat

# What "\s" is in JavaScript. "." isn't a line or paragraph separator there.
SPACE = "\t\n\v\f\r \u00a0\u1680" + "".join(map(chr, range(0x2000, 0x200B))) + "\u2028\u2029\u202f\u205f\u3000\ufeff"
ANY = "[^\r\n\u2028\u2029]"

TITLE_RE = re.compile(f"#[{SPACE}]+([^{SPACE}]{ANY}*)")
INDENT_RE = re.compile(" *")
FENCE_RE = re.compile(r"(`{3,})[^`]*\Z|(~{3,})")
FENCE_END_RE = re.compile(r"(`+|~+) *\Z")
HEADING_RE = re.compile(r"#{1,6}(?= |\Z)")
UNDERLINE_RE = re.compile(r"(?:=+|-+) *\Z")
RULE_RE = re.compile(r"(?:(?:\* *){3,}|(?:_ *){3,}|(?:- *){3,})\Z")
ITEM_RE = re.compile(r"(?:[-+*]|([0-9]{1,9})[.)])(?= |\Z)")
DEEPEST = 100

UNTIL = [(re.compile("<!--"), "-->"), (re.compile(r"<\?"), "?>"), (re.compile(r"<!\[CDATA\["), "]]>"), (re.compile("<![A-Za-z]"), ">")]
CODE_RE = re.compile(r"<(?:pre|script|style|textarea)(?=[ >]|\Z)", re.I | re.A)
CODE_END_RE = re.compile(r"</(?:pre|script|style|textarea)>", re.I | re.A)
HTML_RE = re.compile(
    r"</?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt"
    r"|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu"
    r"|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)"
    r"(?=[ >]|/>|\Z)", re.I | re.A)
TAG_LINE_RE = re.compile(
    r"<(?:[a-z][a-z0-9-]*(?: +[a-z_:][a-z0-9_.:-]*(?: *= *(?:[^ \"'=<>`]+|'[^']*'|\"[^\"]*\"))?)* */?|/[a-z][a-z0-9-]* *)> *\Z",
    re.I | re.A)
HIDDEN_RE = re.compile(r"<(?:!--|[!?])")
CODE_TAG_RE = re.compile(r"<(/?)(pre|script|style|textarea|code|title|template)\b", re.A)

YAML_KEY_RE = re.compile(
    f"(?!(?:[-+]|[0-9]+[.)])[{SPACE}]|[*>`[]|__{ANY}*__|!(?:\\[|!!)|<(?!<)|&#?\\w+;|\\{{[{{%:])"
    f"(?:[{{?&!]|{ANY}*:(?:[{SPACE}]|\\Z))", re.A)
DIVIDER_RE = re.compile(r"(?:\| *)?:?-+:? *(?:\| *:?-+:? *)*(?:\| *)?\Z")
MARK_RE = re.compile(r"\\[\\`<]|`+|<(?:\?|!(?:--|\[CDATA\[|[A-Za-z]))")
IN_HTML_RE = re.compile(r"<!--(?:-?>|.*?(?:-->|\Z))|<[!?][^>]*>", re.S)
SHOWN_RE = re.compile(r"[^ \t\n]")  # what an empty line can't hold
WRAPPER_RE = re.compile(r"(`+|~+) *(markdown|md)?\Z", re.I | re.A)
CONTROL_RE = re.compile(
    f"(?:#{{1,6}}[{SPACE}]{ANY}*\\bDocument (?:Control|Information)[^a-z]*\\Z"
    f"|\\|[{SPACE}*]*Document ID[{SPACE}*]*\\|[^|]*[0-9])", re.I | re.A)


def count_cells(row):
    cells = re.sub(f"\\\\\\||[{SPACE.replace(' ', '')}]", "-", row).strip(" ")
    return 0 if cells == "|" else len(re.sub(r"^\||\|\Z", "", cells).split("|"))


def starts_table(names, divider):
    """Whether a table starts with two lines. Of each: its text, and how far in it is."""
    return (names[1] < 4 and divider[1] < 4
            and DIVIDER_RE.match(divider[0]) and count_cells(divider[0]) == count_cells(names[0]))


def without_comments(heading):
    """A heading without the comments that end in it."""
    if not HIDDEN_RE.search(heading):
        return heading
    runs, ends = {}, {}
    for run in reversed(list(re.finditer("`+", heading))):
        runs.setdefault(len(run[0]), []).append(run.start())
    kept, done = [], 0
    mark = MARK_RE.search(heading)
    while mark:
        found, index, after = mark[0], mark.start(), mark.end()
        if found[0] == "`":
            places = runs.get(len(found), [])  # none if a backslash took the first one
            while places and places[-1] <= index:
                places.pop()
            if places:
                after = places[-1] + len(found)
        elif found[0] == "<":
            until = next(end for begins, end in UNTIL if begins.match(found))
            if ends.get(until, 0) < index + 2:
                end = heading.find(until, index + 2)
                ends[until] = len(heading) if end < 0 else end
            if ends[until] < len(heading):
                after = ends[until] + len(until)
                kept += heading[done:index], IN_HTML_RE.sub("", heading[index:after])
                done = after
        mark = MARK_RE.search(heading, after)
    return "".join(kept) + heading[done:]


class Line:
    """One line of a document. Only a heading has a level, and only a "# " one a title."""

    def __init__(self, kind, level=0, title=None, opens="", closes=False):
        self.kind, self.level, self.title, self.opens, self.closes = kind, level, title, opens, closes


class Plain(dict):
    """The one record of each kind of line that has nothing else to it. Lines share it, as no record changes."""

    def __missing__(self, kind):
        self[kind] = Line(kind)
        return self[kind]


PLAIN = Plain()


class Blocks:
    """The lines of a document."""

    def __init__(self, source):
        self.source = source
        self.texts = source.split("\n")
        self.lines = []
        self.first = None  # the index of the first one that shows anything
        self.around = []   # the quotations (None) and the list items ([width, empty]) that the line is in
        self.depth = 0     # how many of them go on in this line
        self.leaf = None   # the block that the next line can be part of
        self.awaited = ""  # the end mark of the comment that the line is in
        self.last_ends = {}  # the last line with the end of each tag
        self.line, self.at, self.next = "", 0, 0  # the line, how much of it is read, and where its next text is
        self.still = None  # the record of an empty line that changed nothing, which the empty lines after it share
        self.known = 0, 0  # a line, and where it starts in the source

    def indent(self):
        self.next = INDENT_RE.match(self.line, max(self.next, self.at)).end()
        return self.next - self.at

    def add(self, kind, **details):
        if self.first is None and kind and kind != "comment":
            self.first = len(self.lines)
        self.lines.append(Line(kind, **details) if any(details.values()) else PLAIN[kind])

    def start(self, kind, **details):
        self.leaf = None
        del self.around[self.depth:]
        self.add(kind, **details)

    def ends_fence(self, fence, margin=3):
        end = FENCE_END_RE.match(self.line, self.next)
        return bool(end) and self.next - self.at <= margin and end[1][0] == fence[0] and len(end[1]) >= len(fence)

    def uncommented(self, html):
        kept, start = [], 0
        self.awaited = ""
        mark = HIDDEN_RE.search(html)
        while mark:
            kept.append(html[start:mark.start()])
            self.awaited = "-->" if mark[0] == "<!--" else ">"
            end = html.find(self.awaited, mark.start() + 1)
            if end < 0:
                if self.awaited != "-->" and self.around:
                    self.awaited = ""
                return "".join(kept)
            start = end + len(self.awaited)
            self.awaited = ""
            mark = HIDDEN_RE.search(html, start)
        return "".join(kept) + html[start:]

    def add_html(self, html):
        inside = self.leaf
        if inside["fence"]:
            if self.ends_fence(inside["fence"], float("inf")):
                inside["fence"] = ""
            return self.add("code")
        fence = not inside["tag"] and FENCE_RE.match(self.line, self.next)
        if fence:
            inside["fence"] = fence[1] or fence[2]
            return self.add("code")
        is_code = bool(inside["tag"])
        text = html if is_code else self.uncommented(html)
        for end, name in CODE_TAG_RE.findall(text.lower()):
            if not end:
                inside["tag"] = inside["tag"] or name
            elif name == inside["tag"]:
                inside["tag"] = ""
        is_comment = self.line.startswith(("<!", "<?"), self.next) and not text[html.index("<"):].strip(SPACE)
        self.add("code" if is_code else "comment" if is_comment else "html")

    def closes_later(self, tag):
        if tag not in self.last_ends:
            self.last_ends[tag] = max((i for i, text in enumerate(self.texts) if f"</{tag}" in text.lower()), default=-1)
        return self.last_ends[tag] >= len(self.lines)

    def read(self, text):
        empty = not text.strip(" \t")
        if empty and self.still is not None:
            return self.lines.append(self.still)  # like the line before, it can't be the first that shows anything
        around, leaf, awaited = len(self.around), self.leaf, self.awaited
        self.read_line(text)
        # What an empty line does depends only on what is open, so once one has changed
        # nothing, the empty lines after it are the same as it.
        unchanged = (around, awaited) == (len(self.around), self.awaited) and leaf is self.leaf
        self.still = PLAIN[self.lines[-1].kind] if empty and unchanged else None
        return None

    def take_empty_lines(self, rest):
        """Adds the run of empty lines that starts with the one just taken from rest, and takes the rest of the run from it."""
        line, start = self.known
        line, start = len(self.lines), start + sum(map(len, self.texts[line:len(self.lines)])) + len(self.lines) - line
        self.known = line, start
        shown = SHOWN_RE.search(self.source, start)
        run = len(self.texts) - line if shown is None else self.source.count("\n", start, shown.start())
        self.lines.extend(repeat(self.still, run))
        next(islice(rest, run - 1, run - 1), None)

    def read_line(self, text):
        until = self.leaf and self.leaf.get("until")
        ended = until in self.texts[len(self.lines) - 1] if until else not text.strip(" \t")
        if ended and self.awaited == ">":
            self.awaited = ""
        if ended and (self.awaited or until):
            self.leaf = None
        if self.awaited:
            end = text.find(self.awaited)
            shown = "" if end < 0 else self.uncommented(text[end + len(self.awaited):])
            return self.add("html" if shown.strip(SPACE) else "comment")  # what stands beside a comment is shown
        self.line = line = text.expandtabs(4)
        self.at = self.next = 0

        self.depth = 0
        for item in self.around:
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
            elif None not in self.around[self.depth:]:
                # Nothing is left of the line. Only the last item can be empty, and it isn't in that one.
                self.depth = len(self.around) - (1 if self.around[-1][1] else 0)
                break
            self.depth += 1
        self.indent()
        kind = self.leaf and self.leaf["kind"]
        if kind != "text" and self.depth < len(self.around):
            del self.around[self.depth:]
            self.leaf = kind = None
        if kind == "code":
            ended, tag = self.leaf["ends"](text), self.leaf.get("tag")
            if ended:
                self.leaf = None
            if ended and tag:  # to Markdown, this line isn't code, so what it starts goes on
                self.read(text)
                self.lines.pop()
            self.add("code", closes=ended)
            if self.leaf and self.leaf["kind"] == "text":
                self.leaf["last"] = ("", 4)
            return None
        if kind == "html" and (self.leaf["until"] or self.next < len(line)):
            return self.add_html(text)

        while self.indent() < 4 and self.next < len(line) and line[self.next] in ">#`~<=-_*+0123456789":
            rest = line[self.next:]
            is_text = bool(self.leaf) and self.leaf["kind"] == "text"
            in_text = is_text and self.depth == len(self.around)

            if rest[0] == ">":
                if self.depth == DEEPEST:
                    break
                self.leaf = None
                self.around[self.depth:] = [None]
                self.depth += 1
                self.at = self.next + (2 if rest[1:2] == " " else 1)
                continue
            hashes = HEADING_RE.match(rest)
            if hashes:
                title = TITLE_RE.match(without_comments(text))
                return self.start("heading", level=hashes.end(), title=title and title[1].strip(SPACE))
            fence = FENCE_RE.match(rest)
            if fence:
                self.start("code", opens=rest)
                self.leaf = {"kind": "code", "ends": lambda later, fence=fence[1] or fence[2]: self.ends_fence(fence)}
                return None
            if rest[0] == "<":
                if CODE_RE.match(rest):
                    self.start("code")
                    if not CODE_END_RE.search(rest):
                        self.leaf = {"kind": "code", "ends": lambda later: bool(CODE_END_RE.search(later))}
                    return None
                until = next((end for begins, end in UNTIL if begins.match(rest)), "")
                if until or HTML_RE.match(rest) or (not is_text and TAG_LINE_RE.match(rest)):
                    del self.around[self.depth:]
                    self.leaf = {"kind": "html", "fence": "", "tag": "", "until": until}
                    return self.add_html(text)
            if in_text and UNDERLINE_RE.match(rest):
                return self.start("heading", level=1 if rest[0] == "=" else 2)
            if RULE_RE.match(rest):
                return self.start("rule")
            item = ITEM_RE.match(rest)
            empty = bool(item) and not rest[item.end():].strip(" ")
            if not item or self.depth == DEEPEST or (in_text and (empty or int(item[1] or 1) != 1)):
                break
            self.leaf = None
            marked = self.next - self.at + item.end()
            self.at = self.next + item.end()
            gap = self.indent()
            width = 1 if empty or gap > 4 else gap
            self.around[self.depth:] = [[marked + width, empty]]
            self.depth += 1
            self.at += width

        kind = self.leaf and self.leaf["kind"]
        if self.next >= len(line):
            tag = self.leaf["tag"] if kind == "html" else ""
            self.leaf = None
            if tag and self.closes_later(tag):
                self.leaf = {"kind": "code", "tag": tag, "ends": lambda later: f"</{tag}" in later.lower()}
            del self.around[self.depth:]
            return self.add("")
        margin = self.next - self.at
        if margin > 3 and kind != "text":
            self.leaf = None
            return self.add("code")
        if kind != "table":
            last = (line[self.next:], margin if self.depth == len(self.around) else 4)
            is_table = kind == "text" and starts_table(self.leaf["last"], last)
            self.leaf = {"kind": "table"} if is_table else {"kind": "text", "last": last}
        return self.add(self.leaf["kind"])

    def wrapper(self):
        """The mark of the block of code that the document can be in."""
        return None if self.first is None else WRAPPER_RE.match(self.lines[self.first].opens.rstrip(SPACE))

    def title(self):
        """The first title, or None. It stops there, unless the document can be in a block of code."""
        found, rest = None, iter(self.texts)
        for text in rest:
            if self.still is not None and not text.strip(" \t"):
                self.take_empty_lines(rest)  # each is the same as the empty line before
                continue
            self.read(text)
            found = found or self.lines[-1].title
            if found and not self.wrapper():
                break
        return found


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
    start = blocks.first + 1
    texts = source.split("<!-- arckit-provenance:start -->", 1)[0].rstrip(SPACE).split("\n")[start:]
    lines = blocks.lines[start:start + len(texts)]

    last, its_end, inside = len(texts) - 1, None, ""
    for i, text in enumerate(text.strip(SPACE) for text in texts):
        fence = FENCE_RE.match(text)
        mark = (fence[1] or fence[2]) if fence else ""
        if mark == text and mark.startswith(opens[1]) and inside[:1] != opens[1][0]:
            its_end = i
            break
        if not inside or (mark == text and mark.startswith(inside)):
            inside = "" if inside else mark
    end = next((i for i, line in enumerate(lines) if line.closes), last)
    if last in (end, its_end):
        is_document = opens[2] or any(map(CONTROL_RE.match, texts))
    else:
        is_document = any(map(CONTROL_RE.match, texts[:end])) and not any(
            line.level == 1 or (line.kind not in ("code", "comment") and CONTROL_RE.match(text))
            for line, text in zip(lines[end + 1:], texts[end + 1:]))
    return "\n".join(texts) if is_document else None


def extract_first_heading(content):
    source = without_frontmatter(re.sub("\r\n?", "\n", re.sub("\\A\ufeff", "", content or "")))
    blocks = Blocks(source)
    title = blocks.title()
    inside = document_in_code(source, blocks)
    return title if inside is None else Blocks(without_frontmatter(inside)).title()

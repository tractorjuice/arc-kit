"""
The title of a Markdown document, for update-manifest.py.

Titles are published, and a comment in HTML, front matter or code can look like
one. This is a copy in Python of what extractFirstHeading() in
okf-frontmatter.mjs needs, with the same names, and the reasons are given there.
Change both together: tests/plugin/fixtures/title-cases.json holds them to the
same titles.
"""

import re

# What "\s" is in JavaScript. "." isn't a line or paragraph separator there.
SPACE = "\t\n\v\f\r \u00a0\u1680" + "".join(map(chr, range(0x2000, 0x200B))) + "\u2028\u2029\u202f\u205f\u3000\ufeff"
ANY = "[^\r\n\u2028\u2029]"

HASH_RE = re.compile(f"#[{SPACE}]")
TITLE_RE = re.compile(f"#[{SPACE}]+([^{SPACE}]{ANY}*)")
INDENT_RE = re.compile(" *")
FENCE_RE = re.compile(r"(`{3,})[^`]*\Z|(~{3,})")
FENCE_END_RE = re.compile(r"(`+|~+) *\Z")
HEADING_RE = re.compile(r"#{1,6}(?= |\Z)")
UNDERLINE_RE = re.compile(r"(?:=+|-+) *\Z")
RULE_RE = re.compile(r"(?:(?:\* *){3,}|(?:_ *){3,}|(?:- *){3,})\Z")
ITEM_RE = re.compile(r"(?:[-+*]|([0-9]{1,9})[.)])(?= |\Z)")
DEEPEST = 100

COMMENT_RE = re.compile(r"<(?:!--|\?|![a-z]|!\[CDATA\[)", re.I | re.A)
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
PIPE_RE = re.compile(rf"\\{ANY}|\|")
MARK_RE = re.compile(r"\\[\\`<]|`+|<!--")
WRAPPER_RE = re.compile(r"(`+|~+) *(markdown|md)? *\Z", re.I | re.A)
CONTROL_RE = re.compile(
    f"(?:#{{1,6}}[{SPACE}]{ANY}*\\bDocument (?:Control|Information)\\b|\\|[{SPACE}*]*Document ID\\b)", re.I | re.A)


def count_cells(row):
    return len(re.sub(r"^\||\|\Z", "", row.replace("\\|", "").strip(SPACE)).split("|"))


def starts_table(names, divider):
    return divider[1] < 4 and DIVIDER_RE.match(divider[0]) and count_cells(divider[0]) == count_cells(names[0])


def following(places, index):
    while places and places[-1] <= index:
        places.pop()
    return places[-1] if places else float("inf")


def drop_comments(lines, inner):
    """Take out of a paragraph the comments that end in it, or in their row of a table."""
    table = next((i for i in range(len(inner) - 1) if starts_table(inner[i], inner[i + 1])), len(lines))
    for i, part in enumerate([lines[:table]] + [[row] for row in lines[table:]]):
        source = part[0][4] if part else 0
        for line, shown in zip(part, without_comments([line[1] for line in part], i > 0)):
            line[1], line[4] = shown.replace("\r", ""), source
            source += 1 + shown.count("\r")


def without_comments(lines, is_row=False):
    """The lines without their comments. Each line end in one leaves a "\\r", which no line has."""
    text = "\n".join(lines)
    if "<!--" not in text:
        return lines
    runs = {}
    for run in reversed(list(re.finditer("`+", text))):
        runs.setdefault(len(run[0]), []).append(run.start())
    pipes = [mark.start() for mark in PIPE_RE.finditer(text) if mark[0] == "|"][::-1] if is_row else []
    kept, done = [], 0
    mark = MARK_RE.search(text)
    while mark:
        found, index, after = mark[0], mark.start(), mark.end()
        if found[0] == "`":
            end = following(runs.get(len(found), []), index)  # none if a backslash took the first one
            if end < following(pipes, index):
                after = end + len(found)
        elif found == "<!--":
            end = text.find("-->", index + 2)
            if end < 0:
                break
            kept.append(text[done:index] + "\r" * text.count("\n", index, end))
            after = done = end + 3
        mark = MARK_RE.search(text, after)
    shown = ("".join(kept) + text[done:]).split("\n")
    return shown + [""] * (len(lines) - len(shown))


class Blocks:
    """The lines of a document: [kind, text, opens, closes, source] for each, where source is
    the index of the line that the text comes from: it moves up after a comment over lines."""

    def __init__(self, source):
        self.texts = source.split("\n")
        self.lines = []
        self.first = None  # the index of the first one that shows anything
        self.around = []   # the quotations (None) and the list items ([width, empty]) that the line is in
        self.depth = 0     # how many of them go on in this line
        self.leaf = None   # the block that the next line can be part of
        self.awaited = ""  # the end mark of the comment that the line is in
        self.unclosed = set()
        self.line, self.at, self.next = "", 0, 0  # the line, how much of it is read, and where its next text is

    def indent(self):
        self.next = INDENT_RE.match(self.line, max(self.next, self.at)).end()
        return self.next - self.at

    def add(self, kind, text, opens="", closes=False):
        if self.first is None and kind and kind != "comment":
            self.first = len(self.lines)
        self.lines.append([kind, text, opens, closes, len(self.lines)])

    def start(self, kind, text, opens=""):
        self.close()
        del self.around[self.depth:]
        self.add(kind, text, opens)

    def close(self):
        if self.leaf and self.leaf["kind"] == "text" and self.leaf["marked"]:
            drop_comments(self.lines[self.leaf["from"]:], self.leaf["inner"])
        self.leaf = None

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
            end = html.find(self.awaited, mark.start() + 2)
            if end < 0:
                if self.awaited == ">" and self.around:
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
            return self.add("code", "")
        fence = not inside["tag"] and FENCE_RE.match(self.line, self.next)
        if fence:
            inside["fence"] = fence[1] or fence[2]
            return self.add("code", "")
        is_code = bool(inside["tag"])
        text = html if is_code else self.uncommented(html)
        for end, name in CODE_TAG_RE.findall(text.lower()):
            if not end:
                inside["tag"] = inside["tag"] or name
            elif name == inside["tag"]:
                inside["tag"] = ""
        if is_code:
            return self.add("code", "")
        self.add("comment" if self.line.startswith("<!--", self.next) else "html", text)

    def closes_later(self, tag):
        if tag not in self.unclosed:
            for i in range(len(self.lines), len(self.texts)):
                if f"</{tag}" in self.texts[i].lower():
                    return True
        self.unclosed.add(tag)
        return False

    def read(self, text):
        if self.awaited == ">" and self.leaf and not text.strip(" \t"):
            self.awaited = ""
        if self.awaited:
            if not text.strip(" \t"):
                self.leaf = None
            end = text.find(self.awaited)
            return self.add("comment", "" if end < 0 else self.uncommented(text[end + len(self.awaited):]))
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
            self.depth += 1
        self.indent()
        kind = self.leaf and self.leaf["kind"]
        if kind != "text" and self.depth < len(self.around):
            self.close()
            del self.around[self.depth:]
            kind = None
        if kind == "code":
            ended = self.leaf["ends"](text)
            self.add("code", "", closes=ended)
            if ended:
                self.leaf = None
            return None
        if kind == "html" and self.next < len(line):
            return self.add_html(text)

        while self.indent() < 4 and self.next < len(line) and line[self.next] in ">#`~<=-_*+0123456789":
            rest = line[self.next:]
            is_text = bool(self.leaf) and self.leaf["kind"] == "text"
            in_text = is_text and self.depth == len(self.around)

            if rest[0] == ">":
                if self.depth == DEEPEST:
                    break
                self.close()
                self.around[self.depth:] = [None]
                self.depth += 1
                self.at = self.next + (2 if rest[1:2] == " " else 1)
                continue
            if HEADING_RE.match(rest):
                return self.start("heading", without_comments([text])[0])
            fence = FENCE_RE.match(rest)
            if fence:
                self.start("code", "", rest)
                self.leaf = {"kind": "code", "ends": lambda later, fence=fence[1] or fence[2]: self.ends_fence(fence)}
                return None
            if rest[0] == "<":
                if COMMENT_RE.match(rest):
                    self.start("comment", "")
                    self.lines[-1][1] = self.uncommented(text)
                    return None
                if CODE_RE.match(rest):
                    self.start("code", "")
                    if not CODE_END_RE.search(rest):
                        self.leaf = {"kind": "code", "ends": lambda later: bool(CODE_END_RE.search(later))}
                    return None
                if HTML_RE.match(rest) or (not is_text and TAG_LINE_RE.match(rest)):
                    self.close()
                    del self.around[self.depth:]
                    self.leaf = {"kind": "html", "fence": "", "tag": ""}
                    return self.add_html(text)
            if in_text and UNDERLINE_RE.match(rest):
                return self.start("heading", text)
            if RULE_RE.match(rest):
                return self.start("rule", text)
            item = ITEM_RE.match(rest)
            empty = bool(item) and not rest[item.end():].strip(" ")
            if not item or self.depth == DEEPEST or (in_text and (empty or int(item[1] or 1) != 1)):
                break
            self.close()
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
            self.close()
            if tag and self.closes_later(tag):
                self.leaf = {"kind": "code", "ends": lambda later: f"</{tag}" in later.lower()}
            del self.around[self.depth:]
            return self.add("", "")
        if kind != "text":
            if self.next - self.at > 3:
                return self.add("code", "")
            self.leaf = {"kind": "text", "from": len(self.lines), "marked": False, "inner": []}
        self.leaf["marked"] = self.leaf["marked"] or "<!--" in text
        self.leaf["inner"].append((line[self.next:], self.next - self.at if self.depth == len(self.around) else 4))
        return self.add("text", text)

    def wrapper(self):
        """The mark of the block of code that the document can be in."""
        return None if self.first is None else WRAPPER_RE.match(self.lines[self.first][2])

    def title(self):
        """The first title, or None. It stops there, unless the document can be in a block of code."""
        done, found = 0, None
        for text in self.texts:
            self.read(text)
            if self.leaf and self.leaf["kind"] == "text":
                continue  # its comments can still end
            while done < len(self.lines) and not found:
                found = self.title_at(done)
                done += 1
            if found and not self.wrapper():
                return found
        self.close()
        while done < len(self.lines) and not found:
            found = self.title_at(done)
            done += 1
        return found

    def title_at(self, i):
        kind, text, _, _, source = self.lines[i]
        title = kind not in ("code", "comment") and TITLE_RE.match(text)
        return title[1].strip(SPACE) if title and HASH_RE.match(self.texts[source]) else None


def without_frontmatter(text):
    block = re.match(r"---[ \t]*\n(?:(.*?)\n)??(?:[ \t]*---|\.\.\.)[ \t]*(?:\n|\Z)", text, flags=re.S)
    if not block:
        return text
    inside = block[1] or ""
    lines = [line.strip(SPACE) for line in inside.split("\n")]
    first = next((line for line in lines if line and not line.startswith("#")), None)
    is_yaml = (first is None or YAML_KEY_RE.match(first)) and not re.search("(?:\\A|[\n\u2028\u2029])\\|", inside)
    return text[block.end():] if is_yaml else text


def document_in_code(source, blocks):
    opens, first, lines = blocks.wrapper(), blocks.first, blocks.lines
    if not opens:
        return None
    texts = source.split("<!-- arckit-provenance:start -->", 1)[0].rstrip(SPACE).split("\n")
    end = next((i for i in range(first + 1, len(lines)) if lines[i][3]), -1)
    has_control = any(map(CONTROL_RE.match, texts[first + 1:end if end >= 0 else None]))
    if end < 0 or end >= len(texts) - 1:
        is_whole = opens[2] or has_control
    else:
        after = [line[1] for line in lines[end + 1:len(texts)] if line[0] not in ("code", "comment")]
        is_whole = (has_control and not any(map(CONTROL_RE.match, after))
                    and (lines[len(texts) - 1][2].strip(SPACE) == opens[1] or not any(map(TITLE_RE.match, after))))
    return "\n".join(texts[first + 1:]) if is_whole else None


def extract_first_heading(content):
    source = without_frontmatter(re.sub("\r\n?", "\n", re.sub("\\A\ufeff", "", content or "")))
    blocks = Blocks(source)
    title = blocks.title()
    inside = document_in_code(source, blocks)
    return title if inside is None else Blocks(without_frontmatter(inside)).title()

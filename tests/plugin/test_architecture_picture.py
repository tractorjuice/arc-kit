"""The home page's "How it fits together" picture must match the repository.

The old picture was a PNG drawn by hand-typed numbers for v5.5. It still said
71 commands, 16 agents and 128 document types at 6.28.0, and nothing noticed
(#1284). scripts/generate-arckit-architecture-hero.py now draws it from the
repository; these tests count again, independently of the script, and fail
when the page or the still SVG falls behind.
"""
import hashlib
import importlib.util
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
CORE = REPO / "plugins" / "arckit-claude"
PAGE = REPO / "docs" / "index.html"
STILL = REPO / "docs" / "arckit-architecture.svg"
SCRIPT = REPO / "scripts" / "generate-arckit-architecture-hero.py"


def load_script():
    spec = importlib.util.spec_from_file_location("arch_picture", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    sys.modules["arch_picture"] = module
    spec.loader.exec_module(module)
    return module


def expected_facts() -> dict[str, str]:
    """Each figure the picture states, counted here rather than by the script."""
    doc_types = (CORE / "config" / "doc-types.mjs").read_text(encoding="utf-8")
    block = doc_types[doc_types.index("export const DOC_TYPES = {"):]
    block = block[:block.index("\n};")]
    overlays = 0
    for entry in json.loads((REPO / ".claude-plugin" / "marketplace.json").read_text())["plugins"]:
        manifest = json.loads((REPO / entry["source"] / ".claude-plugin" / "plugin.json").read_text())
        overlays += any(d.get("name") == "arckit" for d in manifest.get("dependencies") or [])
    servers = json.loads((CORE / ".mcp.json").read_text())["mcpServers"]
    return {
        "version": "v" + (CORE / "VERSION").read_text().strip(),
        "commands": str(len(list((CORE / "commands").glob("*.md")))),
        "agents": str(len(list((CORE / "agents").glob("*.md")))),
        "doc-types": str(len(re.findall(r"^\s*'[A-Z0-9-]+':\s*\{", block, re.M))),
        "overlays": str(overlays),
        "sources": str(sum(1 for s in servers.values() if s.get("alwaysLoad"))),
        "assistants": str(1 + len(list((REPO / "extensions").glob("*/VERSION")))),
    }


def svgs(text: str) -> list[str]:
    return re.findall(r"<svg\b.*?</svg>", text, re.S)


def page_svgs() -> list[str]:
    page = PAGE.read_text(encoding="utf-8")
    script = load_script()
    start, end = page.index(script.START), page.index(script.END)
    found = svgs(page[start:end])
    assert len(found) == 2, "expected a wide and a narrow picture between the markers"
    return found


def test_every_figure_in_the_picture_matches_the_repository():
    want = expected_facts()
    for svg in page_svgs() + svgs(STILL.read_text(encoding="utf-8")):
        stated = dict(re.findall(r'data-fact="([a-z-]+)"[^>]*>([^<]+)<', svg))
        assert stated == want, f"picture states {stated}, repository has {want}"


def test_page_and_still_are_what_the_script_draws_now():
    """Catches a renamed overlay, assistant or source, which the counts alone miss."""
    script = load_script()
    block, still = script.render(script.read_facts())
    page = PAGE.read_text(encoding="utf-8")
    assert script.page_with(block, page) == page, \
        "docs/index.html is stale: run scripts/generate-arckit-architecture-hero.py"
    assert STILL.read_text(encoding="utf-8") == still, \
        "docs/arckit-architecture.svg is stale: run scripts/generate-arckit-architecture-hero.py"


def test_every_extension_and_mcp_server_has_a_label():
    script = load_script()
    extensions = {p.parent.name for p in (REPO / "extensions").glob("*/VERSION")}
    assert extensions <= set(script.ASSISTANT_LABELS)
    servers = json.loads((CORE / ".mcp.json").read_text())["mcpServers"]
    assert set(servers) <= set(script.SOURCE_LABELS)


def test_picture_is_described_for_screen_readers():
    for svg in page_svgs():
        labelled = re.search(r'aria-labelledby="([^"]+)"', svg).group(1).split()
        assert 'role="img"' in svg
        for ident in labelled:
            assert re.search(rf'<(title|desc) id="{ident}">[^<]{{20,}}</\1>', svg), ident
    desc = re.search(r"<desc [^>]*>([^<]+)</desc>", page_svgs()[0]).group(1)
    facts = expected_facts()
    for key in ("commands", "agents", "doc-types", "overlays", "sources", "assistants"):
        assert facts[key] in desc, key


def test_script_runs_on_any_machine():
    """No Codespace-only output path and no Linux-only font paths (#1284)."""
    source = SCRIPT.read_text(encoding="utf-8")
    assert "/workspaces/" not in source
    assert "/usr/share/fonts" not in source
    assert "import PIL" not in source and "from PIL" not in source


def test_home_page_no_longer_shows_the_old_png():
    page = PAGE.read_text(encoding="utf-8")
    assert "arckit-architecture-hero.png" not in page
    assert "The Enterprise Governance Harness" not in page


def test_png_was_rendered_from_the_current_still():
    """The PNG records the still SVG it came from; one left behind by a release made without Chrome fails."""
    script = load_script()
    meta = script.png_text(REPO / "docs" / "arckit-architecture.png")
    still = STILL.read_text(encoding="utf-8")
    assert meta.get(script.PNG_SOURCE_KEY) == hashlib.sha256(still.encode("utf-8")).hexdigest(), (
        f"docs/arckit-architecture.png shows {meta.get(script.PNG_VERSION_KEY, 'an unknown version')}: "
        "run scripts/generate-arckit-architecture-hero.py --png where Chrome is installed")
    assert meta.get(script.PNG_VERSION_KEY) == expected_facts()["version"].removeprefix("v")


def test_description_reads_as_sentences():
    desc = re.search(r"<desc [^>]*>([^<]+)</desc>", page_svgs()[0]).group(1)
    assert "These checks stop a secret being saved, protect" in desc
    assert "They stops" not in desc

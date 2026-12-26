"""Checks on the home page's "How it fits together" picture that hold between releases.

The old picture was a PNG drawn from hand-typed numbers for v5.5. It still said
71 commands, 16 agents and 128 document types at 6.28.0, and nothing noticed
(#1284). scripts/generate-arckit-architecture-hero.py now draws it from the
repository, and scripts/bump-version.sh runs it at each release.

Between releases the picture may lag the repository by design: a pull request
that adds a command or an overlay shouldn't have to redraw it, or need Chrome
for the PNG. So these tests check only what can't drift between releases. The
checks that recount the figures and redraw the picture are in
tests/plugin/test_release_process.py and run at release, with
ARCKIT_RELEASE_CHECKS=1 (docs/RELEASING.md).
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


def plugin_version() -> str:
    return (CORE / "VERSION").read_text(encoding="utf-8").strip()


def svgs(text: str) -> list[str]:
    return re.findall(r"<svg\b.*?</svg>", text, re.S)


def page_svgs() -> list[str]:
    page = PAGE.read_text(encoding="utf-8")
    script = load_script()
    start, end = page.index(script.START), page.index(script.END)
    found = svgs(page[start:end])
    assert len(found) == 2, "expected a wide and a narrow picture between the markers"
    return found


def test_picture_shows_the_plugin_version():
    """The version moves only at release, when bump-version.sh redraws the picture."""
    for svg in page_svgs() + svgs(STILL.read_text(encoding="utf-8")):
        stated = re.findall(r'data-fact="version"[^>]*>([^<]+)<', svg)
        assert stated == ["v" + plugin_version()], stated


def test_every_extension_and_mcp_server_has_a_label():
    """Kept here, not at release: without a label the script stops in the middle of a bump."""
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
    title = re.search(r"<title [^>]*>([^<]+)</title>", page_svgs()[0]).group(1)
    assert plugin_version() in title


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
    assert meta.get(script.PNG_VERSION_KEY) == plugin_version()


def test_description_reads_as_sentences():
    desc = re.search(r"<desc [^>]*>([^<]+)</desc>", page_svgs()[0]).group(1)
    assert "These checks stop a secret being saved, protect" in desc
    assert "They stops" not in desc

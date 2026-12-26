import filecmp
import os
import re
import json
import shutil
import sys
from pathlib import Path, PurePosixPath

import yaml

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from claude_command_namespacing import IGNORED_NAMES  # noqa: E402


CLAUDE_ONLY_COMMAND_FIELDS = (
    "effort",
    "keep-coding-instructions",
    "paths",
    # `doc-type:` is ArcKit metadata read only by check-doc-type-registry.py,
    # which asserts a recipe's output.type matches what its command declares it
    # writes. Nothing consumes it at runtime on any platform, so it is stripped
    # rather than carried into the generated extensions (#715).
    "doc-type",
    "runtime-assets",
)

CLAUDE_ONLY_AGENT_FIELDS = (
    "effort",
    "initialPrompt",
    "maxTurns",
    "disallowedTools",
    "tools",
    "experimental",
    "omitClaudeMd",
)


USER_CONFIG_PLACEHOLDER_RE = re.compile(r"\$\{user_config\.([A-Za-z_][A-Za-z0-9_]*)\}")


def rewrite_user_config_placeholders(value):
    """Rewrite Claude Code `${user_config.KEY}` placeholders to plain `${KEY}`.

    Non-Claude extensions (Codex, Gemini, OpenCode, Copilot) don't support
    plugin user config and fall back to shell environment variables.
    """
    if not isinstance(value, str):
        return value
    return USER_CONFIG_PLACEHOLDER_RE.sub(r"${\1}", value)


def rewrite_copilot_command_invocations(prompt):
    """Rewrite Claude-style ArcKit slash commands to Copilot prompt names."""
    return prompt.replace("/arckit:", "/arckit-")


def rewrite_vibe_command_invocations(content):
    """Rewrite Claude-style /arckit:X command references to Vibe skill names.

    A named command follows vibe_skill_name, so /arckit:wardley.climate
    becomes /arckit-wardley-climate. The name capture ends on a word
    character, leaving trailing punctuation (`/arckit:arc42.`) as a literal.
    A wildcard or placeholder (/arckit:*, /arckit:{command}) keeps its suffix
    and takes the hyphen form, /arckit-*. A placeholder after a dotted name is
    joined the same way: /arckit:community.{name} becomes
    /arckit-community-{name}.
    """
    content = re.sub(
        r"(?<![\w/])/arckit:((?:\w[\w-]*\.)+)(\{\w+\})",
        lambda match: vibe_skill_invocation(match.group(1) + match.group(2)),
        content,
    )
    content = re.sub(
        r"(?<![\w/])/arckit:(\w(?:[\w.-]*\w)?)",
        lambda match: vibe_skill_invocation(match.group(1)),
        content,
    )
    return re.sub(r"(?<![\w/])/arckit:", "/arckit-", content)


# Commands that never reach a non-Claude target. `build` orchestrates parallel
# `Agent` dispatch, which no other runtime has. Read by converter.py itself and
# by scripts/check-orchestrator-leaks.py, so there is exactly one copy.
CLAUDE_ONLY_COMMANDS = {"build.md"}


def build_agent_map(agents_dir):
    """Build a map from command name to agent file path and content.

    Agent files are named arckit-{name}.md. The corresponding plugin command
    is {name}.md. Returns {command_filename: (agent_path, agent_prompt)}.
    """
    agent_map = {}
    if not os.path.isdir(agents_dir):
        return agent_map
    for filename in os.listdir(agents_dir):
        if filename.startswith("arckit-") and filename.endswith(".md"):
            # arckit-research.md -> research.md
            name = filename.replace("arckit-", "", 1).replace(".md", "")
            command_filename = f"{name}.md"
            agent_path = os.path.join(agents_dir, filename)
            if is_subagent_file(agent_path):
                continue
            with open(agent_path, "r", encoding="utf-8") as f:
                agent_content = f.read()
            agent_prompt = extract_agent_prompt(agent_content)
            agent_map[command_filename] = (agent_path, agent_prompt)
    return agent_map


def extract_frontmatter_and_prompt(content):
    """Extract YAML frontmatter dict and prompt body from markdown."""
    frontmatter = {}
    prompt = content
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) > 2:
            try:
                frontmatter = yaml.safe_load(parts[1]) or {}
            except yaml.YAMLError:
                frontmatter = {}
            prompt = parts[2].strip()
    return frontmatter, prompt


def extract_agent_prompt(content):
    """Extract prompt body from agent file, stripping agent-specific frontmatter."""
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) > 2:
            return parts[2].strip()
    return content


def is_subagent_file(agent_path):
    """True if the agent file's frontmatter has `subagent: true`.

    Subagents are reader/writer subagents dispatched by an orchestrator
    via the Claude Code Agent tool. They are Claude-only — non-Claude
    runtimes (Codex, Gemini, OpenCode, Copilot) do not support subagent
    dispatch, so the converter filters them out of those targets.
    """
    try:
        with open(agent_path, "r", encoding="utf-8") as f:
            content = f.read()
    except OSError:
        return False
    if not content.startswith("---"):
        return False
    parts = content.split("---", 2)
    if len(parts) < 3:
        return False
    try:
        fm = yaml.safe_load(parts[1]) or {}
    except yaml.YAMLError:
        return False
    return bool(fm.get("subagent"))


def copy_agent_stripped(src_path, dest_path, config=None):
    """Copy an agent file to dest, stripping Claude-only frontmatter fields."""
    with open(src_path, "r", encoding="utf-8") as f:
        content = f.read()
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) > 2:
            try:
                fm = yaml.safe_load(parts[1]) or {}
            except yaml.YAMLError:
                fm = {}
            for field in CLAUDE_ONLY_AGENT_FIELDS:
                fm.pop(field, None)
            rebuilt = "---\n" + yaml.dump(fm, default_flow_style=False, allow_unicode=True) + "---" + parts[2]
            if config:
                rebuilt = rewrite_paths(rebuilt, config)
            with open(dest_path, "w", encoding="utf-8") as f:
                f.write(rebuilt)
            return
    if config:
        content = rewrite_paths(content, config)
    # No frontmatter — plain copy
    with open(dest_path, "w", encoding="utf-8") as f:
        f.write(content)


def render_handoffs_section(handoffs, command_format="/arckit:{cmd}"):
    """Render handoffs list as a markdown Suggested Next Steps section."""
    if not handoffs:
        return ""
    lines = [
        "",
        "## Suggested Next Steps",
        "",
        "After completing this command, consider running:",
        "",
    ]
    for h in handoffs:
        cmd = h.get("command", "")
        desc = h.get("description", "")
        cond = h.get("condition", "")
        invocation = (
            command_format(cmd)
            if callable(command_format)
            else command_format.format(cmd=cmd)
        )
        line = f"- `{invocation}`"
        if desc:
            line += f" -- {desc}"
        if cond:
            line += f" *(when {cond})*"
        lines.append(line)
    lines.append("")
    return "\n".join(lines)


def codex_skill_name(command_name):
    """Return a Codex-compatible skill name for an ArcKit command name."""
    return f"arckit-{command_name.replace('.', '-')}"


def codex_skill_invocation(command_name):
    """Return the invocation string for a Codex skill-backed command."""
    return f"${codex_skill_name(command_name)}"


def vibe_skill_name(command_name):
    """Return the Vibe skill filename/name for an ArcKit command name."""
    return f"arckit-{command_name.replace('.', '-')}"


def vibe_skill_invocation(command_name):
    """Return the invocation string for a Vibe skill-backed command."""
    return f"/{vibe_skill_name(command_name)}"


def kimi_skill_name(command_name):
    """Return the Kimi Code CLI skill name for an ArcKit command name."""
    return f"arckit-{command_name.replace('.', '-')}"


def kimi_skill_invocation(command_name):
    """Return the invocation string for a Kimi skill-backed command."""
    return f"/skill:{kimi_skill_name(command_name)}"


def antigravity_skill_name(command_name):
    """Return the Antigravity skill name for an ArcKit command name.

    Antigravity does not namespace a plugin's skills, so the name carries the
    prefix, and it must match the skill's folder name.
    """
    return f"arckit-{command_name.replace('.', '-')}"


def antigravity_skill_invocation(command_name):
    """Return the invocation string for an Antigravity skill-backed command."""
    return f"/{antigravity_skill_name(command_name)}"


def titleize_arckit_name(name):
    """Return a human-readable ArcKit display name."""
    stem = name.replace("arckit-", "", 1).replace(".", "-")
    return "ArcKit " + " ".join(part.capitalize() for part in stem.split("-") if part)


EXTENSION_FILE_ACCESS_BLOCK = """\
**IMPORTANT — Gemini Extension File Access**:
This command runs as a Gemini CLI extension. The extension directory \
(`~/.gemini/extensions/arckit/`) is outside the workspace sandbox, so you \
CANNOT use the read_file tool to access it. Instead:

- To read templates/files: use a shell command, e.g. `cat ~/.gemini/extensions/arckit/templates/foo-template.md`
- To list files: use `ls ~/.gemini/extensions/arckit/templates/`
- To run scripts: use `python3 ~/.gemini/extensions/arckit/scripts/python/create-project.py --json`
- To check file existence: use `test -f ~/.gemini/extensions/arckit/templates/foo-template.md && echo exists`
All extension file access MUST go through shell commands.

"""

# Codex skills name ArcKit's own files as `.arckit/<folder>/...`, the layout
# `arckit init --ai codex` copies into a project. The same skills ship in the
# Codex plugin, which carries these folders at its root, two levels above each
# skill's SKILL.md, and a plugin-only workspace has no `.arckit/` (#1090).
# Codex resolves a skill's relative paths against the folder holding its
# SKILL.md, so the note tells it to use that copy when the project has none.
CODEX_PLUGIN_FILE_DIRS = ("templates", "references", "scripts", "schemas", "config", "data", "skills", "hooks")
CODEX_PLUGIN_FILE_PATH_RE = re.compile(r"\.arckit/(?:" + "|".join(CODEX_PLUGIN_FILE_DIRS) + r")/")
CODEX_PLUGIN_FILES_NOTE = (
    "> **Where ArcKit's own files are.** A path below that starts "
    + ", ".join(f"`.arckit/{d}/`" for d in CODEX_PLUGIN_FILE_DIRS[:-1])
    + f" or `.arckit/{CODEX_PLUGIN_FILE_DIRS[-1]}/` names a file ArcKit ships. "
    "Use the project's copy when it exists; `arckit init --ai codex` creates one. "
    "If it doesn't, use the copy in this plugin: drop `.arckit/` and resolve the "
    "rest against the folder two levels above this `SKILL.md`, which is the "
    "plugin's root. So `.arckit/templates/adr-template.md` is "
    "`<plugin root>/templates/adr-template.md`, and a command gets the absolute "
    "path, as in `node \"<plugin root>/scripts/generate-document-id.mjs\"`. "
    "Every other `.arckit/` path, such as `.arckit/templates-custom/` or "
    "`.arckit/doc-types.json`, belongs to the project and is used as written.\n\n"
)

CONTEXT_HOOK_NOTE = (
    "> **Note**: The ArcKit Project Context hook has already detected all "
    "projects, artifacts, external documents, and global policies. Use that "
    "context below \u2014 no need to scan directories manually."
)

CONTEXT_HOOK_REPLACEMENT = (
    "> **Note**: Before generating, scan `projects/` for existing project "
    "directories. For each project, list all `ARC-*.md` artifacts, check "
    "`external/` for reference documents, and check `000-global/` for "
    "cross-project policies. If no external docs exist but they would "
    "improve output, ask the user."
)


# --- Plugin source directories merged into each non-Claude extension output ---
#
# After the v5.0.0 plugin split, commands live across 6 directories. Non-Claude
# extensions stay monolithic (per the v5 spec), so the converter walks every
# source and merges into one output per format.
#
# Order: community plugins first, core last. Filenames are jurisdiction-prefixed
# (uae-*, fr-*, ca-*, eu-*, at-*) so collisions don't happen, but if they ever
# did, core-last means core wins.

PLUGIN_SOURCES = [
    "plugins/arckit-uae",
    "plugins/arckit-fr",
    "plugins/arckit-nl",
    "plugins/arckit-ca",
    "plugins/arckit-eu",
    "plugins/arckit-at",
    "plugins/arckit-au",
    "plugins/arckit-au-energy",
    "plugins/arckit-us",
    "plugins/arckit-uk-finance",
    "plugins/arckit-uk-nhs",
    "plugins/arckit-uk-legacy",
    "plugins/arckit-uk-food",
    "plugins/arckit-uk-homeoffice",
    "plugins/arckit-uk-defra",
    "plugins/arckit-uk-moj",
    "plugins/arckit-togaf-adm",
    "plugins/arckit-oaa",
    "plugins/arckit-arc42",
    "plugins/arckit-agent-architecture",
    "plugins/arckit-claude",  # core last
]
# Intentionally EXCLUDED from PLUGIN_SOURCES (Claude Code only, not converted):
#   - arckit-fde            : standalone site-generator tooling plugin
#   - arckit-repo           : standalone repository-docs tooling plugin
#   - arckit-uk-gcloud      : PROPRIETARY overlay — must NOT be copied into the
#                             MIT-licensed public extension repos (licence leak).
#                             Ships as a Claude Code marketplace plugin only.
# (All still appear in marketplace.json; exclusion here is deliberate, not drift.)


# --- Agent configuration: adding a new AI target = adding a dictionary entry ---

AGENT_CONFIG = {
    "codex_extension": {
        "name": "Codex Extension",
        "output_dir": "extensions/arckit-codex/prompts",
        "filename_pattern": "arckit.{name}.md",
        "format": "markdown",
        "clean_output_dir": True,
        "path_prefix": ".arckit",
        "extension_dir": "extensions/arckit-codex",
        "copy_commands_to_extension": True,
        "copy_agents_to_extension": True,
        "project_template_overrides": True,
        "has_context_hook": False,
        "has_sync_guides_hook": True,
    },
    "codex_skills": {
        "name": "Codex Skills",
        "output_dir": "extensions/arckit-codex/skills",
        "format": "skill",
        "path_prefix": ".arckit",
        # These skills also ship in the Codex plugin, which has no .arckit/.
        "plugin_files_note": True,
        "project_template_overrides": True,
        "has_context_hook": False,
        "has_sync_guides_hook": True,
    },
    "opencode": {
        "name": "OpenCode CLI",
        "output_dir": "extensions/arckit-opencode/commands",
        "filename_pattern": "arckit.{name}.md",
        "format": "markdown",
        "clean_output_dir": True,
        "path_prefix": ".arckit",
        "extension_dir": "extensions/arckit-opencode",
        "copy_agents_to_extension": True,
        "has_context_hook": False,
        "has_sync_guides_hook": False,
    },
    "gemini": {
        "name": "Gemini CLI",
        "output_dir": "extensions/arckit-gemini/commands/arckit",
        "filename_pattern": "{name}.toml",
        "format": "toml",
        "clean_output_dir": True,
        "path_prefix": "~/.gemini/extensions/arckit",
        "arg_placeholder": "{{args}}",
        "extension_dir": "extensions/arckit-gemini",
        "prepend_block": EXTENSION_FILE_ACCESS_BLOCK,
        "rewrite_read_instructions": True,
        "has_context_hook": True,
        "has_sync_guides_hook": False,
    },
    "copilot": {
        "name": "Copilot",
        "output_dir": "extensions/arckit-copilot/prompts",
        "filename_pattern": "arckit-{name}.prompt.md",
        "format": "prompt",
        "clean_output_dir": True,
        "path_prefix": ".arckit",
        "arg_placeholder": "${input:topic:Enter project name or topic}",
        "extension_dir": "extensions/arckit-copilot",
        "copy_commands_to_extension": False,
        "copy_agents_to_extension": False,
        "has_context_hook": False,
        "has_sync_guides_hook": False,
    },
    "paperclip": {
        "name": "Paperclip",
        "output_dir": "extensions/arckit-paperclip/src/data",
        "format": "json",
        # Paperclip ships templates/, references/, schemas/, data/ and config/
        # at its package root and replaces {arckit_package_root} in each prompt at
        # runtime (src/tools/command-tools.ts), so plugin-root assets resolve
        # there. Executable scripts keep script_path_prefix.
        "path_prefix": "{arckit_package_root}",
        # The placeholder is replaced only in command prompts; skills/ ships
        # beside references/ at the package root, so a skill's plugin-root path
        # becomes package-relative.
        "skill_path_prefix": "",
        "script_path_prefix": "scripts",
        "arg_placeholder": "{topic}",
        "extension_dir": "extensions/arckit-paperclip",
        "copy_commands_to_extension": False,
        "copy_agents_to_extension": False,
        "copy_scripts_to_extension": False,
        "has_context_hook": False,
        "has_sync_guides_hook": False,
    },
    "vibe": {
        "name": "Mistral Vibe",
        "output_dir": "extensions/arckit-vibe/skills",
        "filename_pattern": "{name}.md",
        "format": "vibe_skill",
        "path_prefix": "${VIBE_EXTENSION_ROOT}",
        "extension_dir": "extensions/arckit-vibe",
        "arg_placeholder": "${args}",
        "copy_commands_to_extension": False,
        "copy_agents_to_extension": False,
        "copy_core_skills_to_extension": False,
        "copy_scripts_to_extension": True,
        "copy_references_to_extension": True,
        "copy_schemas_to_extension": True,
        "clean_output_dir": True,
        "has_context_hook": False,
        "has_sync_guides_hook": False,
    },
    "kimi": {
        "name": "Kimi Code CLI",
        "output_dir": "extensions/arckit-kimi/skills",
        "format": "kimi_skill",
        "path_prefix": ".arckit",
        "extension_dir": "extensions/arckit-kimi",
        "copy_commands_to_extension": False,
        "copy_agents_to_extension": False,
        "copy_scripts_to_extension": True,
        "copy_references_to_extension": True,
        "copy_schemas_to_extension": True,
        "clean_output_dir": True,
        "has_context_hook": False,
        "has_sync_guides_hook": False,
    },
    "antigravity": {
        "name": "Antigravity",
        "output_dir": "extensions/arckit-antigravity/skills",
        "format": "antigravity_skill",
        # A skill in an Antigravity plugin can read only its own folder by a
        # relative path, and a plugin-level folder is not documented as
        # reachable, so templates and scripts come from the project's .arckit/
        # (scaffolded by `arckit init --ai antigravity`), as they do for Kimi.
        "path_prefix": ".arckit",
        "extension_dir": "extensions/arckit-antigravity",
        "copy_commands_to_extension": False,
        "copy_agents_to_extension": False,
        "copy_scripts_to_extension": True,
        "copy_references_to_extension": True,
        "copy_schemas_to_extension": True,
        "clean_output_dir": True,
        "has_context_hook": False,
        "has_sync_guides_hook": False,
    },
}


def expand_plugin_root(text, prefix):
    """Replace ${CLAUDE_PLUGIN_ROOT} with `prefix`.

    A shell expands `~` only at the start of an unquoted word, so where the
    placeholder opens a double-quoted string (`node "${CLAUDE_PLUGIN_ROOT}/x.mjs"`)
    a `~/` prefix is written `$HOME/`, which a shell does expand inside double
    quotes. Gemini CLI substitutes `${extensionPath}` only in its manifest and
    hooks.json, never in a command's prompt, so the prompt must carry a path the
    shell can expand itself. Unquoted uses and every other prefix are unchanged.
    """
    if prefix.startswith("~/"):
        text = text.replace('"${CLAUDE_PLUGIN_ROOT}', '"$HOME/' + prefix[2:])
    return text.replace("${CLAUDE_PLUGIN_ROOT}", prefix)


def rewrite_paths(prompt, config):
    """Rewrite ${CLAUDE_PLUGIN_ROOT} paths using agent config."""
    result = rewrite_user_config_placeholders(prompt)

    # Claude commands check `.arckit/templates-custom/` (written by
    # /arckit:customize), then `.arckit/templates/`, then
    # `${CLAUDE_PLUGIN_ROOT}/templates/` for shipped defaults. Codex projects
    # keep shipped defaults in `.arckit/templates/`, so their project override
    # path must be rewritten before plugin-root expansion; that turns the
    # two-step lookup into "templates-custom, then templates-custom", which
    # is collapsed back to one step.
    if config.get("project_template_overrides"):
        result = result.replace(".arckit/templates/", ".arckit/templates-custom/")
        result = re.sub(r"(`\.arckit/templates-custom/([^`]+)`[^\n]*?), then `\.arckit/templates-custom/\2`",
                        r"\1", result)
        result = re.sub(r"(`\.arckit/templates-custom/([^`]+)`[^\n]*?); otherwise, if "
                        r"`\.arckit/templates-custom/\2` exists, prefer that\.", r"\1.", result)

    if config.get("script_path_prefix"):
        result = result.replace(
            "${CLAUDE_PLUGIN_ROOT}/scripts/",
            f"{config['script_path_prefix']}/",
        )

    result = expand_plugin_root(result, config["path_prefix"])

    if config.get("rewrite_read_instructions"):
        result = re.sub(
            r"Read `(" + re.escape(config["path_prefix"]) + r"/[^`]+)`",
            r"Run `cat \1` to read the file",
            result,
        )

    if config.get("prepend_block"):
        result = config["prepend_block"] + result

    if config.get("arg_placeholder"):
        result = result.replace("$ARGUMENTS", config["arg_placeholder"])

    if config.get("format") == "prompt":
        result = rewrite_copilot_command_invocations(result)

    return result


# Claude Code's AskUserQuestion is a UI tool no other runtime has. Every
# non-Claude target gets the same neutral prose, so a generated skill or
# prompt asks the user directly instead of naming a tool it cannot call.
# Ordered: specific phrasings first, then a catch-all so nothing leaks.
# `_QUESTION_TOOL_RULES` entries are (pattern, replacement); a replacement
# keeps the sentence-initial capital of what it replaces.
_QUESTION_TOOL_RULES = [
    # First, so the generic "to ask" rules below cannot leave a doubled "the user".
    (r"use (?:the )?(?:\*\*)?AskUserQuestion(?:\*\*)?(?: tool)? to ask the user", "ask the user"),
    (r"use the \*\*AskUserQuestion\*\* tool to interactively gather", "ask the user for"),
    (r"use the \*\*AskUserQuestion\*\* tool to gather", "ask the user for"),
    (r"use the \*\*AskUserQuestion\*\* tool to ask", "ask the user"),
    (r"use the AskUserQuestion tool to interactively gather", "ask the user for"),
    (r"use the AskUserQuestion tool to gather", "ask the user for"),
    (r"use the AskUserQuestion tool to ask", "ask the user"),
    (r"use AskUserQuestion to ask", "ask the user"),
    # "use AskUserQuestion to clarify with the user", "... to confirm priorities
    # with the user": keep the verb and its object, drop the tool.
    (r"use AskUserQuestion to (\w+)((?:(?! with the user).){0,80}?) with the user", r"\1\2 with the user"),
    (r"use AskUserQuestion to clarify", "ask the user to clarify"),
    (r"use AskUserQuestion to confirm", "ask the user to confirm"),
    (r"Call the \*\*AskUserQuestion\*\* tool exactly once with all (\d+) questions below in a single call\.",
     r"Ask the user all \1 questions below at once, in one message."),
    (r"in a \*\*single AskUserQuestion call\*\*", "**together, in one message**"),
    (r"If the skill calls `AskUserQuestion`", "If the skill asks the user a question"),
    (r"AskUserQuestion choices made", "Question choices made"),
    (r"Skipping the AskUserQuestion triage", "Skipping the triage questions"),
    # A rule that holds only where a selector exists (#1135) stays conditional on any runtime: one that
    # can show a question with options uses it, and one that cannot asks in plain text.
    (r"Where you have (?:the )?(?:\*\*|`)?AskUserQuestion(?:\*\*|`)?(?: tool)?",
     "Where the assistant you are running in has a tool that shows a question with its options to choose from"),
    # Catch-alls. Anything the rules above did not phrase away.
    (r"the \*\*AskUserQuestion\*\* tool", "a question to the user"),
    (r"\*\*AskUserQuestion\*\* tool", "question to the user"),
    (r"the AskUserQuestion tool", "a question to the user"),
    (r"AskUserQuestion tool", "question to the user"),
    (r"`AskUserQuestion`", "a question to the user"),
    (r"AskUserQuestion", "a question to the user"),
]


def neutralise_question_tool(content):
    """Rewrite every mention of Claude Code's AskUserQuestion tool into plain
    "ask the user" prose. Idempotent; safe to apply more than once."""

    def _sub(pattern, replacement):
        def repl(match):
            out = match.expand(replacement) if "\\" in replacement else replacement
            before = match.string[: match.start()].rstrip(" \t")
            at_sentence_start = before == "" or before[-1] in "\n.:!?-*>"
            if at_sentence_start and out[:1].islower():
                out = out[:1].upper() + out[1:]
            return out

        return re.compile(pattern, re.IGNORECASE).sub(repl, content_holder[0])

    content_holder = [content]
    for pattern, replacement in _QUESTION_TOOL_RULES:
        content_holder[0] = _sub(pattern, replacement)
    return content_holder[0]


def rewrite_hook_dependencies(prompt, config):
    """Replace hook-dependent content for platforms without hooks."""
    result = prompt

    # Context injection: replace hook note with self-scan instructions
    if not config.get("has_context_hook", False):
        result = result.replace(CONTEXT_HOOK_NOTE, CONTEXT_HOOK_REPLACEMENT)

    return result


# Default Copilot tools for most ArcKit commands
_COPILOT_DEFAULT_TOOLS = [
    "readFile", "editFiles", "runCommand", "codebase", "search",
]

# Additional tools for research-heavy commands
_COPILOT_RESEARCH_TOOLS = [
    "fetch", "readFile", "editFiles", "runCommand", "codebase", "search",
]


def _copilot_tools_for_prompt(prompt):
    """Determine Copilot tools based on prompt content."""
    if any(kw in prompt for kw in ["WebSearch", "WebFetch", "web research",
                                    "search the web", "fetch", "MCP"]):
        return _COPILOT_RESEARCH_TOOLS
    return _COPILOT_DEFAULT_TOOLS


def format_output(description, prompt, fmt):
    """Format into target format: 'markdown', 'toml', 'prompt', 'skill', or 'vibe_skill'."""
    if fmt == "toml":
        prompt_escaped = prompt.replace("\\", "\\\\").replace('"', '\\"')
        prompt_formatted = '"""\n' + prompt_escaped + '\n"""'
        description_formatted = '"""\n' + description + '\n"""'
        return f"description = {description_formatted}\nprompt = {prompt_formatted}\n"
    elif fmt == "prompt":
        prompt = rewrite_copilot_command_invocations(prompt)
        escaped = description.replace("'", "''")
        tools = _copilot_tools_for_prompt(prompt)
        tools_yaml = "[" + ", ".join(f"'{t}'" for t in tools) + "]"
        return (
            f"---\n"
            f"description: '{escaped}'\n"
            f"agent: 'agent'\n"
            f"tools: {tools_yaml}\n"
            f"---\n\n"
            f"{prompt}\n"
        )
    elif fmt == "vibe_skill":
        return f"{prompt}\n"
    else:
        escaped = description.replace("\\", "\\\\").replace('"', '\\"')
        return f'---\ndescription: "{escaped}"\n---\n\n{prompt}\n'


def format_json_entry(name, description, prompt, template_content, handoffs):
    """Build a single JSON-serializable entry for commands.json."""
    processed_handoffs = []
    for h in (handoffs or []):
        entry = {
            "command": f"arckit-{h.get('command', '')}",
            "description": h.get("description", ""),
        }
        if h.get("condition"):
            entry["condition"] = h["condition"]
        processed_handoffs.append(entry)

    return {
        "name": f"arckit-{name}",
        "description": description,
        "prompt": prompt,
        "template": template_content,
        "handoffs": processed_handoffs,
    }


def read_template_for_command(name, templates_dir):
    """Read the template file for a command, if one exists.

    Template naming convention: {name}-template.md
    """
    template_path = os.path.join(templates_dir, f"{name}-template.md")
    if os.path.isfile(template_path):
        with open(template_path, "r", encoding="utf-8") as f:
            return f.read()
    return None


def convert(commands_dirs, agents_dir):
    """Convert plugin commands to all configured AI agent formats.

    Reads each plugin command once across all source directories, resolves
    agent prompts once, then writes output formats with appropriate path
    rewriting driven by AGENT_CONFIG.

    Args:
        commands_dirs: List of source command directories to merge
            (e.g. ["plugins/arckit-uae/commands/", ..., "plugins/arckit-claude/commands/"]).
            Multiple sources land in the same monolithic extension output per
            the v5.0.0 plugin split design.
        agents_dir: Single agents directory (agents stay in core).
    """
    # Commands that depend on Claude Code-only features (parallel Agent dispatch,
    # plugin skills, etc.). Skipped when generating non-Claude formats because
    # they would silently fail or behave incorrectly on those platforms.
    claude_only_commands = CLAUDE_ONLY_COMMANDS

    for config in AGENT_CONFIG.values():
        os.makedirs(config["output_dir"], exist_ok=True)
        if config.get("format") == "skill":
            for dirname in os.listdir(config["output_dir"]):
                if dirname.startswith("arckit-"):
                    skill_dir = os.path.join(config["output_dir"], dirname)
                    if os.path.isdir(skill_dir):
                        shutil.rmtree(skill_dir)
        elif config.get("clean_output_dir"):
            shutil.rmtree(config["output_dir"], ignore_errors=True)
            os.makedirs(config["output_dir"], exist_ok=True)

    agent_map = build_agent_map(agents_dir)
    counts = {agent_id: 0 for agent_id in AGENT_CONFIG}
    paperclip_entries = []

    # Build merged file list across all plugin sources. Each entry is
    # (commands_dir, filename) so per-source path lookups (templates,
    # standalone overrides) resolve against the correct plugin's tree.
    merged_files = []
    seen_filenames = set()
    for commands_dir in commands_dirs:
        if not os.path.isdir(commands_dir):
            continue
        for filename in sorted(os.listdir(commands_dir)):
            if not filename.endswith(".md"):
                continue
            if filename in seen_filenames:
                # Collision (community vs core, or community vs community).
                # Filenames are jurisdiction-prefixed so this shouldn't
                # happen in practice; warn loudly if it does.
                print(
                    f"  WARNING: duplicate filename {filename} in {commands_dir} "
                    f"— skipping (first occurrence wins)"
                )
                continue
            seen_filenames.add(filename)
            merged_files.append((commands_dir, filename))

    # Sort by filename so extension output order doesn't depend on the
    # PLUGIN_SOURCES iteration order (paperclip's commands.json ordering
    # was previously alphabetical across all commands; preserve that).
    merged_files.sort(key=lambda entry: entry[1])

    for commands_dir, filename in merged_files:
        if filename in claude_only_commands:
            print(f"  Skipped Claude-only command: {filename}")
            continue

        command_path = os.path.join(commands_dir, filename)

        with open(command_path, "r", encoding="utf-8") as f:
            command_content = f.read()

        # Extract frontmatter from command (always use command's description)
        frontmatter, command_prompt = extract_frontmatter_and_prompt(command_content)
        description = frontmatter.get("description", "")
        handoffs = frontmatter.get("handoffs", [])
        runtime_scripts = [asset for asset in frontmatter.get("runtime-assets") or [] if asset.startswith("scripts/")]
        # Strip Claude-only fields — they have no meaning for Codex/OpenCode/Gemini/Copilot targets
        for field in CLAUDE_ONLY_COMMAND_FIELDS:
            frontmatter.pop(field, None)

        # For agent-delegating commands, use the full agent prompt
        # (non-Claude targets don't support the Task/agent architecture)
        if filename in agent_map:
            agent_path, agent_prompt = agent_map[filename]
            prompt = agent_prompt
            # Agent prompts don't contain $ARGUMENTS — append it so the
            # user's query is injected into the generated command
            if "$ARGUMENTS" not in prompt:
                prompt += "\n\n## User Request\n\n```text\n$ARGUMENTS\n```\n"
            source_label = f"{command_path} (agent: {agent_path})"
        else:
            prompt = command_prompt
            source_label = command_path

        base_name = filename.replace(".md", "")

        # Collect entry for Paperclip JSON format
        if "paperclip" in AGENT_CONFIG:
            pc_config = AGENT_CONFIG["paperclip"]
            # A script the command declares as a runtime asset is bundled, so it
            # resolves from the installed package. Any other script it runs,
            # such as the project helper create-project.sh, keeps the project
            # prefix: the package does not ship it.
            pc_source = prompt
            for script in runtime_scripts:
                pc_source = pc_source.replace(f"${{CLAUDE_PLUGIN_ROOT}}/{script}", f"{{arckit_package_root}}/{script}")
            pc_prompt = rewrite_paths(pc_source, pc_config)
            pc_prompt = rewrite_hook_dependencies(pc_prompt, pc_config)
            pc_prompt = neutralise_question_tool(pc_prompt)
            template_content = read_template_for_command(
                base_name,
                os.path.join(os.path.dirname(commands_dir.rstrip(os.sep)), "templates"),
            )
            paperclip_entries.append(
                format_json_entry(base_name, description, pc_prompt, template_content, handoffs)
            )
            counts["paperclip"] += 1

        # Check for standalone command override once (result is agent-independent)
        standalone_path = os.path.join(
            os.path.dirname(commands_dir.rstrip(os.sep)), "commands-standalone", filename
        )
        has_standalone = os.path.isfile(standalone_path)
        standalone_prompt = None
        if has_standalone:
            with open(standalone_path, "r", encoding="utf-8") as f:
                standalone_content = f.read()
            _, standalone_prompt = extract_frontmatter_and_prompt(standalone_content)

        for agent_id, config in AGENT_CONFIG.items():
            if config["format"] == "json":
                continue  # Handled separately (single file for all commands)

            if has_standalone and not config.get("has_sync_guides_hook", False):
                # Use standalone version for platforms lacking required hook
                rewritten = rewrite_paths(standalone_prompt, config)
            else:
                rewritten = rewrite_paths(prompt, config)
                rewritten = rewrite_hook_dependencies(rewritten, config)
                rewritten = neutralise_question_tool(rewritten)

            # Determine handoff command format based on target
            if config["format"] == "prompt":
                cmd_fmt = "/arckit-{cmd}"
            elif config["format"] == "skill":
                cmd_fmt = codex_skill_invocation
            elif config["format"] == "vibe_skill":
                cmd_fmt = lambda cmd: f"/{vibe_skill_name(cmd)}"
            elif config["format"] == "kimi_skill":
                cmd_fmt = kimi_skill_invocation
            elif config["format"] == "antigravity_skill":
                cmd_fmt = antigravity_skill_invocation
            else:
                cmd_fmt = "/arckit:{cmd}"

            handoffs_section = render_handoffs_section(handoffs, command_format=cmd_fmt)

            if handoffs_section:
                rewritten = rewritten.rstrip("\n") + "\n" + handoffs_section.rstrip("\n")

            # For Copilot prompt format with agent-backed commands,
            # generate a thin wrapper that references the .agent.md file
            if config["format"] == "prompt" and filename in agent_map:
                agent_name = filename.replace(".md", "")
                agent_ref = f"arckit-{agent_name}"
                escaped_desc = description.replace("'", "''")
                tools = _copilot_tools_for_prompt(rewritten)
                tools_yaml = "[" + ", ".join(f"'{t}'" for t in tools) + "]"

                content = (
                    f"---\n"
                    f"description: '{escaped_desc}'\n"
                    f"agent: '{agent_ref}'\n"
                    f"tools: {tools_yaml}\n"
                    f"---\n\n"
                    f"Use the `{agent_ref}` agent to handle this request.\n"
                )
                if handoffs_section:
                    content += "\n" + handoffs_section.strip("\n") + "\n"
                content = rewrite_copilot_command_invocations(content)

                out_filename = config["filename_pattern"].format(name=base_name)
                out_path = os.path.join(config["output_dir"], out_filename)
                with open(out_path, "w", encoding="utf-8") as f:
                    f.write(content)
                print(f"  {config['name'] + ':':14s}{source_label} -> {out_path} (agent wrapper)")
                counts[agent_id] += 1
                continue

            if config["format"] == "skill":
                skill_name = codex_skill_name(base_name)
                skill_dir = os.path.join(config["output_dir"], skill_name)
                os.makedirs(skill_dir, exist_ok=True)
                os.makedirs(os.path.join(skill_dir, "agents"), exist_ok=True)

                escaped_desc = description.replace('"', '\\"')
                if config.get("plugin_files_note") and CODEX_PLUGIN_FILE_PATH_RE.search(rewritten):
                    rewritten = CODEX_PLUGIN_FILES_NOTE + rewritten
                skill_md = f'---\nname: {skill_name}\ndescription: "{escaped_desc}"\n---\n\n{rewritten}\n'
                openai_yaml = "policy:\n  allow_implicit_invocation: false\n"

                with open(os.path.join(skill_dir, "SKILL.md"), "w", encoding="utf-8") as f:
                    f.write(skill_md)
                with open(os.path.join(skill_dir, "agents", "openai.yaml"), "w", encoding="utf-8") as f:
                    f.write(openai_yaml)

                print(f"  {config['name'] + ':':14s}{source_label} -> {skill_dir}/")
                counts[agent_id] += 1
            elif config["format"] == "vibe_skill":
                skill_name = vibe_skill_name(base_name)
                content_prompt = format_output(description, rewritten, config["format"])
                escaped_desc = description.replace('"', '\\"')
                skill_md = (
                    f"---\n"
                    f"name: {skill_name}\n"
                    f"display_name: {titleize_arckit_name(skill_name)}\n"
                    f"description: \"{escaped_desc}\"\n"
                    f"tags: [arckit, architecture, governance]\n"
                    f"---\n\n"
                    f"{content_prompt}"
                )
                out_filename = config["filename_pattern"].format(name=skill_name)
                out_path = os.path.join(config["output_dir"], out_filename)
                with open(out_path, "w", encoding="utf-8") as f:
                    f.write(skill_md)
                print(f"  {config['name'] + ':':14s}{source_label} -> {out_path}")
                counts[agent_id] += 1
            elif config["format"] in ("kimi_skill", "antigravity_skill"):
                # Antigravity reads the same Agent Skills layout. Its plugin
                # loader requires `name` to equal the folder name and accepts
                # name, description, disable-model-invocation, license and
                # compatibility: the two fields written here are legal in both.
                skill_name = (
                    kimi_skill_name(base_name)
                    if config["format"] == "kimi_skill"
                    else antigravity_skill_name(base_name)
                )
                skill_dir = os.path.join(config["output_dir"], skill_name)
                os.makedirs(skill_dir, exist_ok=True)

                escaped_desc = description.replace('"', '\\"')
                # Kimi Code documents SKILL.md fields as name, description, type,
                # whenToUse, disableModelInvocation, arguments; undocumented keys
                # are reported as skipped, not rejected. We emit only name/
                # description here regardless — every Claude-only field (effort,
                # keep-coding-instructions, disallowed-tools, paths, handoffs,
                # allowed-tools, model) is dropped by construction: nothing here
                # copies them through. Don't add undocumented fields on the
                # assumption they'd be validated — they're simply skipped.
                skill_md = (
                    f"---\n"
                    f"name: {skill_name}\n"
                    f'description: "{escaped_desc}"\n'
                    f"---\n\n"
                    f"{rewritten}\n"
                )
                with open(
                    os.path.join(skill_dir, "SKILL.md"), "w", encoding="utf-8"
                ) as f:
                    f.write(skill_md)
                print(f"  {config['name'] + ':':14s}{source_label} -> {skill_dir}/")
                counts[agent_id] += 1
            else:
                content = format_output(description, rewritten, config["format"])
                out_filename = config["filename_pattern"].format(name=base_name)
                out_path = os.path.join(config["output_dir"], out_filename)
                with open(out_path, "w", encoding="utf-8") as f:
                    f.write(content)
                print(f"  {config['name'] + ':':14s}{source_label} -> {out_path}")
                counts[agent_id] += 1

    # Write Paperclip commands.json (single file for all commands)
    if "paperclip" in AGENT_CONFIG and paperclip_entries:
        pc_config = AGENT_CONFIG["paperclip"]
        os.makedirs(pc_config["output_dir"], exist_ok=True)
        out_path = os.path.join(pc_config["output_dir"], "commands.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(paperclip_entries, f, indent=2, ensure_ascii=False)
        print(f"  {'Paperclip:':14s}Generated {out_path} ({len(paperclip_entries)} commands)")

    return counts


def replace_generated_commands(src_dir, dest_dir):
    """Make dest_dir hold exactly the generated command files in src_dir.

    dest_dir is rebuilt wholesale, so it is cleared first: a renamed or removed
    command would otherwise leave its old file behind, and push-extensions.sh
    publishes the working tree (6.28.0 nearly shipped the pre-rename
    `wardley.*` files this way).
    """
    shutil.rmtree(dest_dir, ignore_errors=True)
    os.makedirs(dest_dir, exist_ok=True)
    if not os.path.isdir(src_dir):
        return
    for filename in sorted(os.listdir(src_dir)):
        if filename.endswith(".md"):
            shutil.copy2(os.path.join(src_dir, filename), os.path.join(dest_dir, filename))


def copy_extension_files(plugin_sources):
    """Copy supporting files from all plugin sources to extension directories.

    After the v5.0.0 plugin split, `templates/` lives in 6 different source
    directories (one per plugin). Non-Claude extensions stay monolithic, so
    templates from every source are merged into one `templates/` per extension.
    `docs/guides/` is merged the same way: each overlay keeps the guides for
    its own commands, so the core plugin doesn't ship them. Other directories
    (config, schemas, skills, references) are copied from `arckit-claude`,
    with reference files that only an overlay carries added after. `scripts/`
    is rebuilt from every source: the overlays' trees first, then core's
    shipped entries, so core wins a path both carry.

    Args:
        plugin_sources: List of plugin source dirs (e.g. ["plugins/arckit-uae",
            ..., "plugins/arckit-claude"]). The last entry MUST be the core plugin
            ("plugins/arckit-claude"), which is copied last.
    """
    core_plugin_dir = plugin_sources[-1]
    runtime_assets = declared_runtime_assets(plugin_sources)

    # Categories that exist only in the core plugin and are copied from there.
    core_only_copies = [
        ("scripts/bash", "scripts/bash"),
        ("scripts/python", "scripts/python"),
        ("scripts/validate-handoff.mjs", "scripts/validate-handoff.mjs"),
        # Imports ../config/doc-types.mjs, which the ("config", "config")
        # entry below places at the same relative depth in every extension.
        ("scripts/generate-document-id.mjs", "scripts/generate-document-id.mjs"),
        ("scripts/owm-to-mermaid.mjs", "scripts/owm-to-mermaid.mjs"),
        # /arckit:wardley renders the interactive HTML map by default and
        # /arckit:archify is built on it, so both the renderer and the shared
        # OWM reader it imports must ship, at the same relative depth.
        ("scripts/owm-parse.mjs", "scripts/owm-parse.mjs"),
        ("scripts/owm-to-html.mjs", "scripts/owm-to-html.mjs"),
        # /arckit:archify probes for a user-installed Archify before doing
        # anything else; without this the command cannot even report its absence.
        ("scripts/archify-detect.mjs", "scripts/archify-detect.mjs"),
        ("scripts/export-okf.mjs", "scripts/export-okf.mjs"),
        ("scripts/import-okf.mjs", "scripts/import-okf.mjs"),
        # owm-tidy.mjs is invoked by /arckit:wardley --tidy-owm; ship it and its
        # placement-engine dependency so the flag works on non-Claude CLIs too.
        ("hooks/owm-tidy.mjs", "hooks/owm-tidy.mjs"),
        ("hooks/okf-frontmatter.mjs", "hooks/okf-frontmatter.mjs"),
        ("hooks/wardley-label-placement.mjs", "hooks/wardley-label-placement.mjs"),
        ("config", "config"),
        ("schemas", "schemas"),
        ("skills", "skills"),
        ("references", "references"),
    ]

    # Skills that depend on Claude Code-only features (parallel Agent tool
    # dispatch, plugin hooks). Skipped when copying to non-Claude extensions
    # because they would either silently fail or behave incorrectly there.
    claude_only_skills = {"arckit-build"}

    # The script paths core ships, case-folded: core's copy of each wins, so
    # an overlay's copy at the same path is not shipped.
    core_scripts = {}
    for src_rel, _dst_rel in core_only_copies:
        if src_rel.startswith("scripts/"):
            for path in _script_files(os.path.join(core_plugin_dir, src_rel)):
                rel = os.path.relpath(path, os.path.join(core_plugin_dir, "scripts"))
                core_scripts[rel.replace(os.sep, "/").casefold()] = rel.replace(os.sep, "/")

    for config in AGENT_CONFIG.values():
        ext_dir = config.get("extension_dir")
        if not ext_dir:
            continue
        copy_scripts = config.get("copy_scripts_to_extension", True)
        print(f"Copying to {config['name']} extension ({ext_dir})...")

        # Merge templates from every plugin source into one templates/ dir.
        ext_templates_dir = os.path.join(ext_dir, "templates")
        if os.path.isdir(ext_templates_dir):
            shutil.rmtree(ext_templates_dir)
        os.makedirs(ext_templates_dir, exist_ok=True)
        merged_template_count = 0
        for src_plugin in plugin_sources:
            src_templates = os.path.join(src_plugin, "templates")
            if not os.path.isdir(src_templates):
                continue
            for entry in os.listdir(src_templates):
                src_path = os.path.join(src_templates, entry)
                dst_path = os.path.join(ext_templates_dir, entry)
                if os.path.isfile(src_path):
                    shutil.copy2(src_path, dst_path)
                    merged_template_count += 1
                elif os.path.isdir(src_path):
                    if os.path.isdir(dst_path):
                        shutil.rmtree(dst_path)
                    shutil.copytree(src_path, dst_path)
                    merged_template_count += sum(
                        len(files) for _, _, files in os.walk(dst_path)
                    )
        print(
            f"  Merged templates from {len(plugin_sources)} plugin source(s) "
            f"-> {ext_templates_dir} ({merged_template_count} files)"
        )

        # Merge `data/` from every plugin source into one data/ dir, the same
        # way `templates/` is merged above. plugins/arckit-eu/data/ (arc-kit#782,
        # the CSF calculator catalogue) is the first plugin to use this shape;
        # this merge is generic so any future plugin's data/ ships too. A
        # script that reads it (arckit-eu's csf-score.mjs) ships with its
        # overlay's scripts/ and finds it at ../data/; where the script is
        # missing, the model reads the data directly.
        ext_data_dir = os.path.join(ext_dir, "data")
        if os.path.isdir(ext_data_dir):
            shutil.rmtree(ext_data_dir)
        merged_data_count = 0
        for src_plugin in plugin_sources:
            src_data = os.path.join(src_plugin, "data")
            if not os.path.isdir(src_data):
                continue
            os.makedirs(ext_data_dir, exist_ok=True)
            for entry in os.listdir(src_data):
                src_path = os.path.join(src_data, entry)
                dst_path = os.path.join(ext_data_dir, entry)
                if os.path.isfile(src_path):
                    shutil.copy2(src_path, dst_path)
                    merged_data_count += 1
                elif os.path.isdir(src_path):
                    if os.path.isdir(dst_path):
                        shutil.rmtree(dst_path)
                    shutil.copytree(src_path, dst_path)
                    merged_data_count += sum(
                        len(files) for _, _, files in os.walk(dst_path)
                    )
        if merged_data_count:
            print(
                f"  Merged data from {len(plugin_sources)} plugin source(s) "
                f"-> {ext_data_dir} ({merged_data_count} files)"
            )

        # Merge `docs/guides/` from every plugin source. Each overlay ships
        # the guides for its own commands; core's tree holds only core's.
        # Core is last in plugin_sources, so it wins a name collision.
        ext_guides_dir = os.path.join(ext_dir, "docs", "guides")
        if os.path.isdir(ext_guides_dir):
            shutil.rmtree(ext_guides_dir)
        merged_guide_count = 0
        for src_plugin in plugin_sources:
            src_guides = os.path.join(src_plugin, "docs", "guides")
            if not os.path.isdir(src_guides):
                continue
            shutil.copytree(src_guides, ext_guides_dir, dirs_exist_ok=True)
            merged_guide_count += sum(
                len(files) for _, _, files in os.walk(src_guides)
            )
        print(
            f"  Merged guides from {len(plugin_sources)} plugin source(s) "
            f"-> {ext_guides_dir} ({merged_guide_count} files)"
        )

        # scripts/ is rebuilt on every run, so a script an overlay renames or
        # deletes cannot linger and be published by push-extensions.sh. The
        # overlays' trees go in first and core's entries below are merged in.
        ext_scripts_dir = os.path.join(ext_dir, "scripts")
        if os.path.isdir(ext_scripts_dir):
            shutil.rmtree(ext_scripts_dir)
        if copy_scripts:
            merged_scripts = copy_overlay_scripts(
                plugin_sources[:-1], ext_scripts_dir, core_scripts)
            if merged_scripts:
                print(f"  Merged {merged_scripts} overlay script file(s)")

        # Core-only categories
        for src_rel, dst_rel in core_only_copies:
            if not copy_scripts and src_rel.startswith("scripts/"):
                continue
            if src_rel == "skills" and not config.get("copy_core_skills_to_extension", True):
                continue
            src = os.path.join(core_plugin_dir, src_rel)
            dst = os.path.join(ext_dir, dst_rel)
            if os.path.isdir(src):
                if src_rel.startswith("scripts/"):
                    # Merge, so the overlay scripts beside core's stay.
                    shutil.copytree(src, dst, dirs_exist_ok=True, ignore=_ignore_script_entries)
                else:
                    if os.path.isdir(dst):
                        shutil.rmtree(dst)
                    shutil.copytree(src, dst)
                if dst_rel == "skills":
                    # Skip Claude-only skills for non-Claude targets
                    for skill_name in claude_only_skills:
                        skill_path = os.path.join(dst, skill_name)
                        if os.path.isdir(skill_path):
                            shutil.rmtree(skill_path)
                            print(f"  Skipped Claude-only skill: {skill_name}")
                    strip_claude_only_skill_fields(dst)
                    if skill_path_prefix(config) is not None:
                        rewrite_skill_plugin_root(dst, skill_path_prefix(config))
                file_count = sum(len(files) for _, _, files in os.walk(dst))
                print(f"  Copied: {src} -> {dst} ({file_count} files)")
            elif os.path.isfile(src):
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(src, dst)
                print(f"  Copied: {src} -> {dst}")

        # Overlay-only references. The loop above replaces references/
        # wholesale from arckit-claude, so a reference file that only a
        # community plugin carries never reached the extensions, while the
        # converted commands still told the model to read it there:
        # uk-nhs-dcb0129/-dcb0160 (duaa2025.md, hazard-archetypes.md,
        # nhs-clinical-safety-checklist.md), five oaa commands
        # (placeholder-substitutions.md) and agent-integration /
        # agent-inventory (agent-architecture-reference.md). Shared
        # references exist in core too and are byte-identical, so core wins.
        merged_refs = 0
        for src_plugin in plugin_sources[:-1]:
            src_dir = os.path.join(src_plugin, "references")
            if not os.path.isdir(src_dir):
                continue
            for entry in sorted(os.listdir(src_dir)):
                src_path = os.path.join(src_dir, entry)
                if not os.path.isfile(src_path):
                    continue
                if os.path.exists(os.path.join(core_plugin_dir, "references", entry)):
                    continue
                dst_path = os.path.join(ext_dir, "references", entry)
                os.makedirs(os.path.dirname(dst_path), exist_ok=True)
                shutil.copy2(src_path, dst_path)
                merged_refs += 1
        if merged_refs:
            print(f"  Merged {merged_refs} overlay-only reference file(s)")
        # Explicit command dependencies also ship to runtimes that omit shell
        # helpers (Paperclip). Never overwrite a conflicting core/overlay asset.
        for relative, source in runtime_assets.items():
            destination = Path(ext_dir) / relative
            if destination.exists() and (
                not destination.is_file() or destination.read_bytes() != source.read_bytes()
            ):
                raise SystemExit(f"converter: conflicting runtime asset {relative}")
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, destination)


def declared_runtime_assets(plugin_sources):
    """Validate explicit, plugin-local command runtime dependencies before copying.

    Dependencies are regular files under scripts/, schemas/ or data/. Paths must
    be portable and cannot traverse or follow symlinks out of their plugin.
    Duplicate declarations are allowed only for the same path and same bytes.
    """
    assets = {}
    folded = {}
    for plugin in plugin_sources:
        plugin_root = Path(plugin).resolve()
        for command in sorted((plugin_root / "commands").glob("*.md")):
            frontmatter, _ = extract_frontmatter_and_prompt(command.read_text(encoding="utf-8"))
            declared = frontmatter.get("runtime-assets", [])
            if not isinstance(declared, list):
                raise SystemExit(f"converter: {command} runtime-assets must be a list")
            for relative in declared:
                if not isinstance(relative, str):
                    raise SystemExit(f"converter: {command} runtime asset must be a path string")
                path = PurePosixPath(relative)
                if (not relative or any(ord(c) < 32 for c in relative) or "\\" in relative or ":" in relative
                        or path.is_absolute() or any(p.startswith(".") for p in relative.split("/"))
                        or len(path.parts) < 2 or path.parts[0] not in {"scripts", "schemas", "data"}
                        or str(path) != relative):
                    raise SystemExit(f"converter: unsafe runtime asset path in {command}: {relative!r}")
                source = plugin_root.joinpath(*path.parts)
                if (not source.is_file() or source.is_symlink()
                        or not source.resolve().is_relative_to(plugin_root)):
                    raise SystemExit(f"converter: missing or escaped runtime asset {relative} in {plugin}")
                prior = folded.get(relative.casefold())
                if prior is not None and (prior != relative or assets[prior].read_bytes() != source.read_bytes()):
                    raise SystemExit(f"converter: conflicting runtime asset {relative} in {plugin}")
                folded[relative.casefold()] = relative
                assets[relative] = source
    return assets


def runtime_asset_drift(root):
    """Return absent/stale declared dependencies in generated public targets."""
    root = Path(root)
    assets = declared_runtime_assets([root / source for source in PLUGIN_SOURCES])
    drift = []
    for config in AGENT_CONFIG.values():
        if not config.get("extension_dir"):
            continue
        extension = root / config["extension_dir"]
        for relative, source in assets.items():
            target = extension / relative
            if (not target.is_file() or target.is_symlink()
                    or not target.resolve().is_relative_to(extension.resolve())
                    or target.read_bytes() != source.read_bytes()):
                drift.append(str(target.relative_to(root)))
    return drift


# Test code in an overlay's scripts/ is for the overlay's own CI and never
# ships. Generated and OS clutter is IGNORED_NAMES, the list the local plugin
# mirror (sync-claude-plugin-layout.py) skips too.
SCRIPT_TEST_DIRS = {"test", "tests", "__tests__", "fixtures"}
SCRIPT_TEST_FILE = re.compile(r"^test_.*\.py$|\.(?:test|spec)\.[cm]?[jt]s$")


def _ignore_script_entries(_directory, names):
    """shutil.copytree ignore= callback with the same rules as _script_files."""
    return {n for n in names
            if n in IGNORED_NAMES or n in SCRIPT_TEST_DIRS or SCRIPT_TEST_FILE.search(n)}


def _script_files(src):
    """The files under a script path or tree that may ship, in a stable order."""
    if os.path.isfile(src):
        return [src]
    found = []
    for root, dirs, files in os.walk(src):
        skip = _ignore_script_entries(root, dirs + files)
        dirs[:] = sorted(d for d in dirs if d not in skip)
        found.extend(os.path.join(root, f) for f in sorted(files) if f not in skip)
    return found


def copy_overlay_scripts(overlay_dirs, ext_scripts_dir, core_scripts):
    """Copy every overlay's scripts/ tree into an extension's scripts/ dir.

    A community plugin's commands call its scripts as
    ${CLAUDE_PLUGIN_ROOT}/scripts/<name>, which rewrite_paths points at the
    extension's scripts/ dir, the same place as core's. arckit-nl's NORA/GEMMA
    extract fetch (arc-kit#941) is the first script only an overlay carries.

    A path core ships (core_scripts, {case-folded path: path}) is skipped:
    core's copy wins, and every overlay carries core's helper scripts
    (sync-shared-assets.py, whose --check catches a stale copy). Otherwise two
    overlays may carry one path only with identical bytes. Any other clash
    stops the run, as does a path that differs from another only in case: on
    a case-insensitive filesystem (macOS, where releases are cut) the two are
    one file, so one plugin's commands would run the other's script.

    Returns the number of files copied.
    """
    shipped = {}
    for plugin in overlay_dirs:
        src_dir = os.path.join(plugin, "scripts")
        if not os.path.isdir(src_dir):
            continue
        for src in _script_files(src_dir):
            rel = os.path.relpath(src, src_dir).replace(os.sep, "/")
            core_rel = core_scripts.get(rel.casefold())
            if core_rel == rel:
                continue
            if core_rel is not None:
                raise SystemExit(
                    f"converter: {os.path.basename(plugin)} ships scripts/{rel}, which "
                    f"differs from core's scripts/{core_rel} only in case. Rename one."
                )
            prior = shipped.get(rel.casefold())
            if prior is not None:
                prior_rel, prior_plugin, prior_src = prior
                if prior_rel == rel and filecmp.cmp(prior_src, src, shallow=False):
                    continue
                raise SystemExit(
                    f"converter: {os.path.basename(prior_plugin)} ships scripts/{prior_rel} "
                    f"and {os.path.basename(plugin)} ships scripts/{rel}; both would land on "
                    "one path in the extensions with different content. Rename one."
                )
            shipped[rel.casefold()] = (rel, plugin, src)
            dst = os.path.join(ext_scripts_dir, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)
    return len(shipped)


def skill_path_prefix(config):
    """What ${CLAUDE_PLUGIN_ROOT} becomes in a target's copied skills: its
    `skill_path_prefix` ("" for package-relative), else its `path_prefix`."""
    return config.get("skill_path_prefix", config.get("path_prefix"))


def rewrite_skill_plugin_root(skills_dir, prefix):
    """Point a copied reference skill's ${CLAUDE_PLUGIN_ROOT} paths at `prefix`.

    Command bodies go through rewrite_paths; reference skills are copied
    verbatim, so without this a skill that names a plugin file, such as
    architecture-workflow's interview-pattern.md, kept a variable only Claude
    Code expands (#1213).
    """
    if not os.path.isdir(skills_dir):
        return
    for root, _dirs, files in os.walk(skills_dir):
        for filename in files:
            if not filename.endswith(".md"):
                continue
            filepath = os.path.join(root, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            rewritten = (content.replace("${CLAUDE_PLUGIN_ROOT}/", "") if prefix == ""
                         else expand_plugin_root(content, prefix))
            if rewritten != content:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(rewritten)


def strip_claude_only_skill_fields(skills_dir):
    """Strip Claude-only frontmatter fields (paths, allowed-tools, disallowed-tools)
    from SKILL.md files,
    and neutralise Claude Code's AskUserQuestion tool in their bodies. Both
    skill copy paths (the core_only_copies loop and copy_reference_skills)
    end here, so this is the one place a reference skill is made runtime-neutral."""
    if not os.path.isdir(skills_dir):
        return
    for root, _dirs, files in os.walk(skills_dir):
        for filename in files:
            if filename != "SKILL.md":
                continue
            filepath = os.path.join(root, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            rebuilt = neutralise_question_tool(content)
            if rebuilt.startswith("---"):
                parts = rebuilt.split("---", 2)
                if len(parts) > 2:
                    try:
                        fm = yaml.safe_load(parts[1]) or {}
                    except yaml.YAMLError:
                        fm = None
                    # allowed-tools carries Claude Code permission rules such as
                    # Read(/${CLAUDE_PLUGIN_ROOT}/**); other runtimes neither
                    # expand the variable nor share the rule syntax.
                    claude_only = [k for k in ("paths", "allowed-tools", "disallowed-tools") if k in (fm or {})]
                    if fm is not None and claude_only:
                        for k in claude_only:
                            fm.pop(k, None)
                        rebuilt = (
                            "---\n"
                            + yaml.dump(fm, default_flow_style=False, allow_unicode=True, sort_keys=False)
                            + "---"
                            + parts[2]
                        )
            if rebuilt != content:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(rebuilt)


CODEX_ENV_PLACEHOLDER = re.compile(r"\$\{(?:user_config\.)?([A-Za-z_][A-Za-z0-9_]*)\}")


def codex_header_fields(headers):
    """Map Claude MCP ``headers`` to the fields Codex reads for an HTTP server.

    Codex ignores ``headers``, in config.toml and in a plugin's .mcp.json alike
    (#1289). A value taken from the environment goes in ``env_http_headers``,
    which names the variable; a fixed value goes in ``http_headers``.
    """
    fixed, from_env = {}, {}
    for name, value in headers.items():
        whole = CODEX_ENV_PLACEHOLDER.fullmatch(value)
        if whole:
            from_env[name] = whole.group(1)
        elif "${" in value:
            raise ValueError(
                f"Codex can't fill part of header {name!r} from the environment: {value!r}"
            )
        else:
            fixed[name] = value
    fields = {}
    if fixed:
        fields["http_headers"] = fixed
    if from_env:
        fields["env_http_headers"] = from_env
    return fields


def generate_codex_config_toml(mcp_json_path, agents_dir, output_path):
    """Generate config.toml for Codex extension with MCP servers and agent roles."""
    def hook_command(event_name):
        return (
            "command = 'HOOK=\"${CODEX_PLUGIN_ROOT:+$CODEX_PLUGIN_ROOT/hooks/arckit-codex-hook.mjs}\"; "
            "[ -f \"$HOOK\" ] || HOOK=\"$(git rev-parse --show-toplevel 2>/dev/null)/.codex/hooks/arckit-codex-hook.mjs\"; "
            "[ -f \"$HOOK\" ] || HOOK=\"$(ls -td \"$HOME\"/.codex/plugins/cache/arckit/arckit-codex/*/hooks/arckit-codex-hook.mjs 2>/dev/null | head -n 1)\"; "
            f"node \"$HOOK\" {event_name}'"
        )

    lines = [
        "# ArcKit Codex Extension Configuration",
        "# Auto-generated by scripts/converter.py — do not edit directly",
        "",
        "[features]",
        "hooks = true",
        "plugin_hooks = true",
        "",
        "# ── Lifecycle Hooks ─────────────────────────────────",
        "# Resolve hook scripts from plugin root, project config, or installed plugin cache.",
        "",
        "[[hooks.SessionStart]]",
        'matcher = "startup|resume|clear"',
        "",
        "[[hooks.SessionStart.hooks]]",
        'type = "command"',
        hook_command("SessionStart"),
        "timeout = 10",
        'statusMessage = "Loading ArcKit context"',
        "",
        "[[hooks.UserPromptSubmit]]",
        "",
        "[[hooks.UserPromptSubmit.hooks]]",
        'type = "command"',
        hook_command("UserPromptSubmit"),
        "timeout = 10",
        'statusMessage = "Checking ArcKit prompt"',
        "",
        "[[hooks.PreToolUse]]",
        'matcher = "Read|Bash|apply_patch|Edit|Write"',
        "",
        "[[hooks.PreToolUse.hooks]]",
        'type = "command"',
        hook_command("PreToolUse"),
        "timeout = 10",
        'statusMessage = "Checking ArcKit file policy"',
        "",
        "[[hooks.PostToolUse]]",
        'matcher = "apply_patch|Edit|Write"',
        "",
        "[[hooks.PostToolUse.hooks]]",
        'type = "command"',
        hook_command("PostToolUse"),
        "timeout = 10",
        'statusMessage = "Updating ArcKit metadata"',
        "",
        "[[hooks.PermissionRequest]]",
        'matcher = "mcp__.*"',
        "",
        "[[hooks.PermissionRequest.hooks]]",
        'type = "command"',
        hook_command("PermissionRequest"),
        "timeout = 10",
        'statusMessage = "Checking ArcKit MCP policy"',
        "",
        "[[hooks.Stop]]",
        "",
        "[[hooks.Stop.hooks]]",
        'type = "command"',
        hook_command("Stop"),
        "timeout = 10",
        'statusMessage = "Recording ArcKit session"',
        "",
    ]

    # MCP servers section
    if os.path.isfile(mcp_json_path):
        with open(mcp_json_path, "r", encoding="utf-8") as f:
            mcp_config = json.load(f)
        servers = mcp_config.get("mcpServers", {})
        if servers:
            lines.append("# ── MCP Servers ─────────────────────────────────────")
            lines.append("")
            # Claude Code-only MCP fields that other platforms (Codex/Gemini/OpenCode)
            # don't understand and shouldn't see in their generated configs.
            CLAUDE_ONLY_MCP_FIELDS = {"alwaysLoad"}
            for name, server in servers.items():
                lines.append(f"[mcp_servers.{name}]")
                for key, value in server.items():
                    if key in CLAUDE_ONLY_MCP_FIELDS:
                        continue
                    if key == "headers":
                        for field, headers in codex_header_fields(value).items():
                            header_parts = [f'"{hk}" = "{hv}"' for hk, hv in headers.items()]
                            lines.append(f"{field} = {{ {', '.join(header_parts)} }}")
                    else:
                        lines.append(f'{key} = "{rewrite_user_config_placeholders(value)}"')
                lines.append("")

    # Agent roles section
    if os.path.isdir(agents_dir):
        agent_files = sorted(
            f for f in os.listdir(agents_dir)
            if f.startswith("arckit-") and f.endswith(".md")
        )
        if agent_files:
            lines.append("# ── Agent Roles (experimental) ──────────────────────")
            lines.append("# Requires: codex multi-agent feature flag enabled")
            lines.append("")
            lines.append("[agents]")
            lines.append("max_threads = 3")
            lines.append("max_depth = 1")
            lines.append("job_max_runtime_seconds = 600")
            lines.append("")

            for filename in agent_files:
                agent_path = os.path.join(agents_dir, filename)
                if is_subagent_file(agent_path):
                    continue
                with open(agent_path, "r", encoding="utf-8") as f:
                    content = f.read()
                frontmatter, _ = extract_frontmatter_and_prompt(content)
                name = frontmatter.get("name", filename.replace(".md", ""))
                desc = frontmatter.get("description", "")
                first_line = desc.strip().split("\n")[0].strip()
                toml_name = filename.replace(".md", "")

                lines.append(f"[agents.{name}]")
                escaped_desc = first_line.replace('"', '\\"')
                lines.append(f'description = "{escaped_desc}"')
                lines.append(f'config_file = "agents/{toml_name}.toml"')
                lines.append("")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"  Generated: {output_path}")


def generate_codex_mcp_json(mcp_json_path, output_path):
    """Generate Codex plugin MCP config from Claude MCP config."""
    if not os.path.isfile(mcp_json_path):
        return

    with open(mcp_json_path, "r", encoding="utf-8") as f:
        mcp_config = json.load(f)

    servers = mcp_config.get("mcpServers", {})
    codex_servers = {}
    for name, server in servers.items():
        codex_server = {}
        for key, value in server.items():
            if key == "alwaysLoad":
                continue
            if key == "headers":
                codex_server.update(codex_header_fields(value))
            else:
                codex_server[key] = rewrite_user_config_placeholders(value)
        codex_servers[name] = codex_server

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump({"mcpServers": codex_servers}, f, indent=2)
        f.write("\n")
    print(f"  Generated: {output_path}")


KIMI_WRITE_MATCHER = "^(Write|WriteFile)$"
KIMI_WRITE_EDIT_MATCHER = "^(Edit|Write|StrReplaceFile|WriteFile)$"


def generate_kimi_hooks():
    """Build the Kimi plugin-manifest ``hooks`` array.

    Kimi hook entries are flat objects: ``{event, matcher, command, timeout}``.
    Every entry routes through ``hooks/kimi-hook-adapter.mjs``, which runs the
    unmodified Claude hook as a child and translates its Claude-shaped output
    into Kimi's stdout/exit-code contract. The optional third adapter argument
    is a path substring that replaces Claude's ``if:`` condition, which Kimi's
    flat schema has no equivalent for.

    Deliberately excluded: version-check / v5-migration-banner (Claude Code
    version specific), graph-inject and sync-guides (they match Claude
    ``/arckit:`` slash commands that do not exist in Kimi), validate-reader-handoff /
    inject-agent-context (subagent hooks with no effect under Kimi), and external-context-watch (FileChanged has no
    Kimi event).

    NOTE: not yet smoke-tested against a live Kimi runtime — see the Kimi
    extension memory. The adapter's translation logic is unit-tested in
    isolation (tests/plugin/test_kimi_hook_adapter.mjs).
    """
    def command(target, guard=None):
        base = f"node ./hooks/kimi-hook-adapter.mjs {target}"
        return f"{base} {guard}" if guard else base

    # Kimi matchers are regexes run with re.search against Kimi's own tool
    # names (WriteFile, StrReplaceFile); the Claude names stay for hosts that
    # report them. Anchored so an MCP tool whose name merely contains "Write"
    # or "Edit" does not reach the fail-closed security guards.
    write = KIMI_WRITE_MATCHER
    write_edit = KIMI_WRITE_EDIT_MATCHER

    # event, matcher (""=all), target hook, timeout (s), path guard
    specs = [
        ("SessionStart", "", "arckit-session.mjs", 5, None),
        ("SessionStart", "", "notify-stale-artifacts.mjs", 8, None),
        ("UserPromptSubmit", "", "arckit-context.mjs", 10, None),
        ("UserPromptSubmit", "", "secret-detection.mjs", 5, None),
        ("PreToolUse", write_edit, "file-protection.mjs", 5, None),
        ("PreToolUse", write_edit, "secret-file-scanner.mjs", 5, None),
        ("PreToolUse", write, "validate-arc-filename.mjs", 5, "/projects/"),
        ("PreToolUse", write, "score-validator.mjs", 5, "/vendors/scores.json"),
        ("PreToolUse", write, "validate-wardley-math.mjs", 5, "/wardley-maps/"),
        ("PreToolUse", write, "validate-backlog-totals.mjs", 5, "-BKLG-"),
        ("PostToolUse", write_edit, "provenance-stamp.mjs", 5, "/projects/"),
        ("PostToolUse", write_edit, "tidy-wardley-labels.mjs", 10, "/wardley-maps/"),
        ("PostToolUse", write, "update-manifest.mjs", 5, "/projects/"),
        ("PostToolUse", ".*", "telemetry.mjs", 3, None),
        ("Stop", "", "session-learner.mjs", 10, None),
        ("StopFailure", "", "session-learner.mjs", 10, None),
        ("PostCompact", "", "postcompact-rehydrate.mjs", 5, None),
    ]

    hooks = []
    for event, matcher, target, timeout, guard in specs:
        entry = {"event": event}
        if matcher:
            entry["matcher"] = matcher
        entry["command"] = command(target, guard)
        entry["timeout"] = timeout
        hooks.append(entry)
    return hooks


def generate_kimi_plugin_json(mcp_json_path, version, output_path):
    """Generate the Kimi Code CLI plugin manifest.

    Remote MCP servers map to ``url`` (plus ``headers`` when present); stdio
    servers map to ``command``/``args``/``env``. Claude's ``type`` discriminator
    has no Kimi equivalent and is dropped; the shape is inferred from whether
    ``url`` or ``command`` is present.

    CAVEAT: Kimi's published mcpServers schema documents only ``url`` for remote
    servers — ``headers`` is NOT documented and is unverified against the Kimi
    runtime. The two keyed servers (google-developer-knowledge, datacommons-mcp)
    rely on ``headers`` to send their API key, so those two may fail to
    authenticate under Kimi until this is confirmed on a live instance.
    """
    servers = {}
    if os.path.isfile(mcp_json_path):
        with open(mcp_json_path, "r", encoding="utf-8") as f:
            mcp_config = json.load(f)
        for name, entry in mcp_config.get("mcpServers", {}).items():
            mapped = {}
            if entry.get("url"):
                mapped["url"] = entry["url"]
                if entry.get("headers"):
                    mapped["headers"] = entry["headers"]
            elif entry.get("command"):
                mapped["command"] = entry["command"]
                if entry.get("args"):
                    mapped["args"] = entry["args"]
                if entry.get("env"):
                    mapped["env"] = entry["env"]
            else:
                continue
            servers[name] = mapped

    manifest = {
        "name": "arckit",
        "version": version,
        "description": (
            "The Enterprise Architecture Governance Harness: strategy, "
            "architecture, delivery and assurance artefacts."
        ),
        "author": "ArcKit",
        "homepage": "https://github.com/tractorjuice/arckit-kimi",
        "repository": "https://github.com/tractorjuice/arckit-kimi",
        "license": "MIT AND CC-BY-SA-4.0",
        "keywords": [
            "enterprise-architecture",
            "governance",
            "procurement",
            "public-sector",
            "kimi",
        ],
        "skills": "./skills/",
        "sessionStart": {"skill": "architecture-workflow"},
        "mcpServers": servers,
        "hooks": generate_kimi_hooks(),
        "interface": {
            "displayName": "ArcKit",
            "shortDescription": (
                "Strategy, architecture, delivery and assurance artefacts"
            ),
            "longDescription": (
                "Use ArcKit to create, review, and connect architecture, "
                "procurement, governance, compliance, research, and delivery "
                "artefacts in Kimi Code CLI."
            ),
            "developerName": "ArcKit",
            "websiteURL": "https://github.com/tractorjuice/arc-kit",
        },
    }

    # user_config placeholders are Claude-only; non-Claude targets fall back
    # to plain environment variables.
    rendered = rewrite_user_config_placeholders(
        json.dumps(manifest, indent=2, ensure_ascii=False)
    )

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(rendered + "\n")
    print(f"  Generated: {output_path} ({len(servers)} MCP servers)")


def generate_codex_plugin_manifest(output_dir):
    """Generate Codex plugin manifest for the standalone ArcKit Codex bundle."""
    version_path = os.path.join(output_dir, "VERSION")
    version = "0.0.0"
    if os.path.isfile(version_path):
        with open(version_path, "r", encoding="utf-8") as f:
            version = f.read().strip() or version

    manifest = {
        "name": "arckit-codex",
        "version": version,
        "description": "Enterprise architecture governance, procurement, research, and delivery workflows for Codex.",
        "author": {
            "name": "ArcKit",
            "url": "https://github.com/tractorjuice/arc-kit",
        },
        "homepage": "https://github.com/tractorjuice/arckit-codex",
        "repository": "https://github.com/tractorjuice/arckit-codex",
        "license": "MIT AND CC-BY-SA-4.0",
        "keywords": [
            "enterprise-architecture",
            "governance",
            "procurement",
            "public-sector",
            "codex",
        ],
        "skills": "./skills/",
        "mcpServers": "./.mcp.json",
        "hooks": "./hooks/hooks.json",
        "interface": {
            "displayName": "ArcKit",
            "shortDescription": "Architecture governance workflows for Codex",
            "longDescription": "Use ArcKit to create, review, and connect architecture, procurement, governance, compliance, research, and delivery artifacts in Codex.",
            "developerName": "ArcKit",
            "category": "Productivity",
            "capabilities": [
                "Interactive",
                "Write",
                "MCP",
            ],
            "websiteURL": "https://github.com/tractorjuice/arc-kit",
            "defaultPrompt": [
                "Use ArcKit to start an architecture governance project.",
                "Use ArcKit to assess requirements, risks, decisions, and procurement options.",
            ],
            "brandColor": "#2F6F6D",
        },
    }

    manifest_dir = os.path.join(output_dir, ".codex-plugin")
    os.makedirs(manifest_dir, exist_ok=True)
    manifest_path = os.path.join(manifest_dir, "plugin.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    print(f"  Generated: {manifest_path}")


def generate_agent_toml_files(agents_dir, output_dir, path_prefix=".arckit"):
    """Generate per-agent .toml config files for Codex extension."""
    if not os.path.isdir(agents_dir):
        return

    os.makedirs(output_dir, exist_ok=True)
    count = 0

    for filename in sorted(os.listdir(agents_dir)):
        if not (filename.startswith("arckit-") and filename.endswith(".md")):
            continue

        agent_path = os.path.join(agents_dir, filename)
        if is_subagent_file(agent_path):
            continue
        with open(agent_path, "r", encoding="utf-8") as f:
            content = f.read()

        frontmatter, prompt = extract_frontmatter_and_prompt(content)
        prompt = rewrite_paths(
            prompt,
            {
                "path_prefix": path_prefix,
                "project_template_overrides": True,
            },
        )
        prompt_escaped = prompt.replace("\\", "\\\\").replace('"""', '\\"\\"\\"')

        agent_name = frontmatter.get("name", filename.replace(".md", ""))

        toml_name = filename.replace(".md", ".toml")
        toml_path = os.path.join(output_dir, toml_name)

        toml_content = (
            f"# Auto-generated from plugins/arckit-claude/agents/{filename}\n"
            f"# Do not edit — edit the source and re-run scripts/converter.py\n"
            f"\n"
            f'name = "{agent_name}"\n'
            f"\n"
            f'developer_instructions = """\n'
            f"{prompt_escaped}\n"
            f'"""\n'
        )

        with open(toml_path, "w", encoding="utf-8") as f:
            f.write(toml_content)
        count += 1

    print(f"  Generated {count} agent .toml files in {output_dir}")


VIBE_TOOL_MAP = {
    "Read": "read_file",
    "Glob": "glob",
    "Grep": "grep",
    "Write": "write_file",
    "Edit": "edit_file",
    "MultiEdit": "edit_file",
    "Bash": "bash",
    "TodoWrite": "todo",
    "WebSearch": "web_search",
    "WebFetch": "web_fetch",
    "AskUserQuestion": "ask_user_question",
}


def vibe_tool_name(tool_name):
    """Translate Claude Code tool identifiers to Vibe tool identifiers."""
    if tool_name.startswith("mcp__plugin_arckit_"):
        return "mcp_" + tool_name.replace("mcp__plugin_arckit_", "", 1)
    return VIBE_TOOL_MAP.get(tool_name, tool_name)


def toml_string(value):
    """Return a TOML-safe basic string."""
    return json.dumps(value or "", ensure_ascii=False)


def generate_vibe_agent_toml_files(agents_dir, output_dir, version, path_prefix="${VIBE_EXTENSION_ROOT}"):
    """Generate Mistral Vibe agent .toml files from Claude agent definitions."""
    if not os.path.isdir(agents_dir):
        return []

    shutil.rmtree(output_dir, ignore_errors=True)
    os.makedirs(output_dir, exist_ok=True)
    generated = []

    for filename in sorted(os.listdir(agents_dir)):
        if not (filename.startswith("arckit-") and filename.endswith(".md")):
            continue

        agent_path = os.path.join(agents_dir, filename)
        # Reader/writer subagents are Claude-only — Vibe has no subagent
        # dispatch primitive, so registering them would surface 19 agents
        # whose own descriptions say "Not user-invocable" (#447).
        if is_subagent_file(agent_path):
            continue

        with open(agent_path, "r", encoding="utf-8") as f:
            content = f.read()

        frontmatter, prompt = extract_frontmatter_and_prompt(content)
        prompt = rewrite_paths(
            prompt,
            {
                "path_prefix": path_prefix,
                "project_template_overrides": True,
            },
        )

        agent_name = frontmatter.get("name", filename.replace(".md", ""))
        toml_name = f"{agent_name}.toml"
        toml_path = os.path.join(output_dir, toml_name)
        description = frontmatter.get("description", "")
        max_turns = int(frontmatter.get("maxTurns", 30) or 30)
        effort = frontmatter.get("effort", "high")
        model = frontmatter.get("model", "mistral-large-2")
        if model == "inherit":
            model = "mistral-large-2"
        tools = [vibe_tool_name(tool) for tool in frontmatter.get("tools", [])]

        lines = [
            f"# ArcKit {titleize_arckit_name(agent_name)} Agent",
            f"# Derived from {agent_path}",
            "# Part of the ArcKit Enterprise Architecture Governance Harness",
            "",
            'agent_type = "subagent"',
            f"display_name = {toml_string(titleize_arckit_name(agent_name))}",
            "",
            f"description = {toml_string(description)}",
            "",
            'safety = "safe"',
            f"max_turns = {max_turns}",
            f"effort = {toml_string(effort)}",
            "",
            "# Tool permissions",
            f"enabled_tools = {json.dumps(tools, ensure_ascii=False)}",
            "disabled_tools = []",
            "",
            "# Model configuration",
            f"model = {toml_string(model)}",
            "",
            "# System prompt",
            f"system_prompt = {toml_string(prompt)}",
            "",
            "[metadata]",
            f"source = {toml_string(agent_path)}",
            f"version = {toml_string(version)}",
            f"tags = {json.dumps(['arckit', agent_name], ensure_ascii=False)}",
            "",
        ]

        with open(toml_path, "w", encoding="utf-8") as f:
            f.write("\n".join(lines))
        generated.append(toml_name)

    print(f"  Generated {len(generated)} Vibe agent .toml files in {output_dir}")
    return generated


def generate_vibe_config_toml(output_path, version, agent_files):
    """Generate Mistral Vibe extension config."""
    lines = [
        "# ArcKit Mistral Vibe Extension Configuration",
        f"# Version: {version}",
        "# Generated from ArcKit canonical plugin (plugins/arckit-claude/)",
        "",
        "[extension]",
        'name = "arckit"',
        f"version = {toml_string(version)}",
        'description = """',
        "The Enterprise Architecture Governance Harness - 73+ slash commands across",
        "strategy, architecture, delivery, and assurance. Enables enterprise architects",
        "to manage architecture principles, requirements, vendor evaluation, risk",
        "management, and compliance workflows in Mistral Vibe.",
        '"""',
        'author = "TractorJuice"',
        'repository = "https://github.com/tractorjuice/arckit-vibe"',
        'license = "MIT AND CC-BY-SA-4.0"',
        'homepage = "https://tractorjuice.github.io/arc-kit/"',
        "",
        "[extension.feature_flags]",
        "enable_community_overlays = true",
        "enable_experimental = false",
        "",
        "[extension.mcp]",
        "servers = [",
        '    "aws-knowledge",',
        '    "microsoft-learn",',
        '    "google-developer-knowledge",',
        '    "govreposcrape",',
        '    "datacommons-mcp"',
        "]",
        "",
        "[extension.agents]",
        "files = [",
    ]
    for index, filename in enumerate(agent_files):
        suffix = "," if index < len(agent_files) - 1 else ""
        lines.append(f"    {toml_string(filename)}{suffix}")
    lines.extend(
        [
            "]",
            "",
            "[extension.defaults]",
            'organisation_name = ""',
            'default_classification = "OFFICIAL"',
            'governance_framework = "Generic"',
            'classification_scheme = "UK"',
            'path_prefix = "${VIBE_EXTENSION_ROOT}"',
            'templates_dir = ".arckit/templates"',
            'custom_templates_dir = ".arckit/templates-custom"',
            "",
        ]
    )

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"  Generated: {output_path}")


def copy_reference_skills(src_skills_dir, dest_skills_dir):
    """Copy non-command reference skills into a non-Claude extension."""
    if not os.path.isdir(src_skills_dir):
        return

    os.makedirs(dest_skills_dir, exist_ok=True)
    count = 0
    for entry in sorted(os.listdir(src_skills_dir)):
        src = os.path.join(src_skills_dir, entry)
        if entry.startswith("arckit-") or not os.path.isdir(src):
            continue
        dst = os.path.join(dest_skills_dir, entry)
        if os.path.isdir(dst):
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
        count += 1

    strip_claude_only_skill_fields(dest_skills_dir)
    dest_label = os.path.basename(os.path.dirname(dest_skills_dir.rstrip("/")))
    dest_label = dest_label.removeprefix("arckit-").capitalize() or "extension"
    print(f"  Copied {count} {dest_label} reference skill dirs to {dest_skills_dir}")


def _rewrite_skill_content(
    content,
    *,
    skill_dir_name,
    invocation_fn,
    platform_label,
    plugin_root_prefix,
):
    """Rewrite Claude Code-specific references in one skill body.

    Pure and platform-parameterised so Codex and Kimi share one implementation.
    `invocation_fn` maps a bare command name to that platform's invocation
    string (for example `codex_skill_invocation` or `kimi_skill_invocation`).
    """

    def normalize_invocation(match):
        return invocation_fn(match.group(1))

    sample_invocation = invocation_fn("x")
    inv_prefix = sample_invocation[: -len("x")]  # "$arckit-" or "/skill:arckit-"

    # Rewrite a small number of Claude Code-only workflow notes that
    # otherwise leak into generated skills. Do this before the generic
    # command invocation rewrite so filesystem paths such as
    # `.claude/commands/arckit.foo.md` are converted as paths, not
    # accidentally rewritten into malformed invocation snippets.
    if skill_dir_name == "arckit-template-builder":
        community_name_invocation = invocation_fn("community.{name}")
        community_security_invocation = invocation_fn("community.security-assessment")
        content = content.replace("Slash Command", f"{platform_label} Skill")
        content = content.replace("slash command", f"{platform_label} skill")
        content = content.replace(
            "Ask these questions BEFORE reading any templates. Call the **AskUserQuestion** tool exactly once with all 4 questions below in a single call. Do NOT proceed until the user has answered.",
            "Ask these questions BEFORE reading any templates. Present all 4 questions together, then wait for the user's answers before continuing.",
        )
        content = content.replace(
            "Use the Read tool only — do NOT use Bash, Glob, or Agent to search for templates.",
            "Read these files directly. Do not search broadly or delegate this step.",
        )
        content = content.replace(" using the Write tool", "")
        content = content.replace(" using the Write tool.", ".")
        content = content.replace(
            "The Write tool MUST be used for all file creation, and the reply summarises what was written",
            "Write generated artifacts to files instead of printing full content in the response",
        )
        content = content.replace("command file", "skill file")
        content = content.replace("Command Structure", "Skill Structure")
        content = content.replace(
            f"Generate a matching `{community_name_invocation}` skill file",
            f"Generate a matching `{community_name_invocation}` skill",
        )
        content = content.replace(
            f'If "{platform_label} Skill" is selected, generate a skill file in Step 6.',
            f'If "{platform_label} Skill" is selected, generate a skill in Step 6.',
        )
        content = content.replace(
            "description: {Brief description of what this command generates}\nargument-hint: \"<project ID or name>\"",
            "name: arckit-community-{name}\ndescription: \"{Brief description of what this skill generates}\"",
        )
        content = content.replace(
            ".claude/commands/arckit.community.{name}.md",
            ".agents/skills/arckit-community-{name}/SKILL.md",
        )
        content = content.replace(
            ".claude/commands/arckit.community.security-assessment.md",
            ".agents/skills/arckit-community-security-assessment/SKILL.md",
        )
        content = content.replace(".claude/commands/", ".agents/skills/")
        content = content.replace(".claude/commands", ".agents/skills")
        content = content.replace(
            "arckit.community.{name}.md",
            "arckit-community-{name}/SKILL.md",
        )
        content = content.replace(
            "arckit.community.security-assessment.md",
            "arckit-community-security-assessment/SKILL.md",
        )
        content = content.replace(
            "/arckit:community.{name}",
            community_name_invocation,
        )
        content = content.replace(
            "/arckit:community.security-assessment",
            community_security_invocation,
        )
        content = content.replace(
            "arckit.community.{name}",
            community_name_invocation,
        )
        content = content.replace(
            "arckit.community.security-assessment",
            community_security_invocation,
        )
        content = content.replace(
            f"This location is auto-discovered by Claude Code as a project-level {platform_label} skill",
            f"This location is auto-discovered by {platform_label} as a project-level skill",
        )

    # The command-name capture must END in a word char so a sentence-final
    # full stop (or other trailing punctuation) is left as a literal rather
    # than swallowed into the name — otherwise `/arckit:stakeholders.` renders
    # as `$arckit-stakeholders-` (the `.` is captured then mapped `.`->`-`).
    # Internal dots/hyphens (wardley.climate, security-assessment) are kept.
    _cmd_name = r"(\w(?:[\w.-]*\w)?)"

    # Rewrite /arckit:X -> platform invocation (colon-prefixed plugin format)
    content = re.sub(
        r"(?<![\w/])/arckit:" + _cmd_name,
        normalize_invocation,
        content,
    )

    # Rewrite /arckit.X -> platform invocation (dot-prefixed format)
    content = re.sub(
        r"(?<![\w/])/arckit\." + _cmd_name,
        normalize_invocation,
        content,
    )

    # Rewrite /prompts:arckit.X -> platform invocation (old Codex prompt format)
    content = re.sub(
        r"/prompts:arckit\." + _cmd_name,
        normalize_invocation,
        content,
    )

    # Normalize any already-rewritten skill invocations that still
    # contain command-name dots, such as $arckit-wardley.climate.
    # The capture must end in an alphanumeric so a trailing full stop is not
    # re-consumed (otherwise it undoes the trailing-punctuation fix above).
    # A prefix that opens with a slash (`/arckit-`) also sits inside file paths
    # such as `/tmp/arckit-wardley.owm`, which are not invocations: only a
    # slash that does not follow a word character or another slash counts.
    _not_in_a_path = r"(?<![\w/])" if inv_prefix.startswith("/") else ""
    content = re.sub(
        _not_in_a_path + re.escape(inv_prefix) + r"([A-Za-z0-9][A-Za-z0-9.-]*\.[A-Za-z0-9.-]*[A-Za-z0-9])",
        normalize_invocation,
        content,
    )
    content = re.sub(r"(?<![\w/])/arckit:\*", f"{inv_prefix}*", content)
    content = re.sub(r"(?<![\w/])/arckit:", inv_prefix, content)
    content = re.sub(r"(?<![\w/])/arckit\.", inv_prefix, content)
    content = content.replace(f"`/{inv_prefix}", f"`{inv_prefix}")
    content = content.replace(f"(/{inv_prefix}", f"({inv_prefix}")
    content = content.replace(f"Run `/{inv_prefix}", f"Run `{inv_prefix}")

    # Generated skills ask the user directly instead of naming Claude
    # Code's AskUserQuestion UI tool (shared with every non-Claude target).
    content = neutralise_question_tool(content)
    content = re.sub(
        r"use AskUserQuestion to confirm",
        "ask the user to confirm",
        content,
        flags=re.IGNORECASE,
    )
    content = re.sub(
        r"use AskUserQuestion to clarify with the user",
        "ask the user to clarify",
        content,
        flags=re.IGNORECASE,
    )
    content = content.replace("using AskUserQuestion", "by asking the user")
    content = content.replace(
        "AskUserQuestion with multiple-choice options",
        "multiple-choice options",
    )
    content = content.replace("single AskUserQuestion call", "single message")
    content = content.replace("AskUserQuestion", "direct user question")

    if skill_dir_name == "arckit-template-builder":
        content = content.replace(
            "For official promotion: rename command (drop `community.` prefix), change banner to `Template Origin: Official`, and open a PR.",
            "For official promotion: rename the generated skill if needed, change banner to `Template Origin: Official`, and open a PR.",
        )
        content = content.replace(
            "Rename skill file: drop `community.` prefix",
            "Rename or relocate the community skill if promoting it to an official ArcKit command",
        )
        content = content.replace(
            "Rename command file: drop `community.` prefix",
            "Rename or relocate the community skill if promoting it to an official ArcKit command",
        )
        content = content.replace(
            "Copy of the command (if generated)",
            "Copy of the skill (if generated)",
        )
        content = content.replace(
            "Copy the command (if generated)",
            "Copy of the skill (if generated)",
        )
        content = content.replace(
            "Community commands use the `community.` prefix",
            "Community skills use the `arckit-community-` prefix",
        )

    content = content.replace(
        "The Stop hook (`validate-wardley-math.mjs`) checks both blocks for consistency.",
        "Manually check that the OWM source and Mermaid output stay consistent after conversion.",
    )
    content = content.replace(
        "### Example 5: Continuous Monitoring with `/loop`",
        "### Example 5: Repeat Monitoring",
    )
    health_invocation = invocation_fn("health")
    content = content.replace(
        f"```bash\n/loop 30m {health_invocation} SEVERITY=HIGH\n```",
        f"```text\n{health_invocation} SEVERITY=HIGH\n```",
    )
    content = content.replace(
        "Runs the health check every 30 minutes during your session, surfacing HIGH severity findings as they appear. Useful during long architecture sessions where multiple artifacts are being created or updated. Requires Claude Code v2.1.97+.",
        "Re-run this health check periodically during long architecture sessions to "
        "surface HIGH severity findings as artifacts change. "
        f"{platform_label} does not provide a built-in loop command; "
        "use a scheduler if you need automation.",
    )

    # Remove SessionStart hook reference
    content = content.replace(
        "- Use ArcKit Project Context from the SessionStart hook if available\n",
        "",
    )

    # Rewrite plugin root paths
    content = content.replace("${CLAUDE_PLUGIN_ROOT}", plugin_root_prefix)

    return content


def rewrite_codex_skills(skills_dir):
    """Rewrite Claude Code-specific references in skills for Codex extension.

    - /arckit:X -> $arckit-X (skill invocation syntax)
    - /arckit.X -> $arckit-X
    - /prompts:arckit.X -> $arckit-X
    - Remove SessionStart hook references
    - ${CLAUDE_PLUGIN_ROOT} -> .arckit
    """
    if not os.path.isdir(skills_dir):
        return

    count = 0
    for root, dirs, files in os.walk(skills_dir):
        for filename in files:
            if not filename.endswith(".md"):
                continue
            filepath = os.path.join(root, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()

            original = content
            content = _rewrite_skill_content(
                content,
                skill_dir_name=os.path.basename(root),
                invocation_fn=codex_skill_invocation,
                platform_label="Codex",
                plugin_root_prefix=".arckit",
            )
            # A reference skill naming ArcKit's files needs the same note as a
            # command skill, or a plugin-only workspace can't find them (#1090).
            if (filename == "SKILL.md" and CODEX_PLUGIN_FILE_PATH_RE.search(content)
                    and CODEX_PLUGIN_FILES_NOTE not in content and content.startswith("---")):
                _, fm, body = content.split("---", 2)
                content = f"---{fm}---\n\n{CODEX_PLUGIN_FILES_NOTE}{body.lstrip(chr(10))}"

            if content != original:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(content)
                rel_path = os.path.relpath(filepath, skills_dir)
                print(f"  Rewrote: {skills_dir}/{rel_path}")
                count += 1

    if count:
        print(f"  Rewrote {count} skill files for Codex skill invocation format")


ANTIGRAVITY_PLUGIN_DESCRIPTION = (
    "Enterprise architecture governance: commands that draft requirements, business cases, design "
    "reviews and UK government assessments from templates."
)


def generate_antigravity_plugin(mcp_json_path, version, extension_dir):
    """Write the Antigravity plugin manifest and its MCP configuration.

    `plugin.json` sits at the plugin root. Its schema allows no unknown key, so
    only documented fields are written. Skills are found in `skills/` without
    being listed.

    `mcp_config.json` takes the keyless remote servers only. A server that needs
    a key has to declare it under `variables`, and a plugin with an unset
    variable installs disabled until the user fills it in: two optional servers
    would switch off all of ArcKit. The README says how to add them by hand.
    """
    servers, left_out = {}, []
    if os.path.isfile(mcp_json_path):
        with open(mcp_json_path, "r", encoding="utf-8") as f:
            mcp_config = json.load(f)
        for name, entry in mcp_config.get("mcpServers", {}).items():
            # A key from the user's configuration, or a path inside the Claude
            # plugin, cannot be carried over: leave the server out and say so.
            if "user_config" in json.dumps(entry) or "${" in json.dumps(entry):
                left_out.append(name)
            elif entry.get("url"):
                # `url` and `serverUrl` are both read; `url` is what the plugin
                # documentation's own example uses.
                servers[name] = {"url": entry["url"]}
            elif entry.get("command"):
                mapped = {"command": entry["command"]}
                for key in ("args", "env"):
                    if entry.get(key):
                        mapped[key] = entry[key]
                servers[name] = mapped
            else:
                left_out.append(name)

    manifest = {
        "$schema": "https://antigravity.google/schemas/v1/plugin.json",
        "name": "arckit",
        "displayName": "ArcKit",
        "version": version,
        "description": ANTIGRAVITY_PLUGIN_DESCRIPTION,
        "logo": "assets/logo.svg",
        "suggestedPrompts": [
            "/arckit-start",
            "/arckit-requirements Build a payment processing system",
            "/arckit-navigator",
        ],
        "author": {"name": "ArcKit", "url": "https://arckit.org"},
        "homepage": "https://arckit.org",
        "repository": "https://github.com/tractorjuice/arckit-antigravity",
        "license": "MIT AND CC-BY-SA-4.0",
        "keywords": ["enterprise-architecture", "governance", "procurement", "public-sector", "uk-government"],
    }
    os.makedirs(extension_dir, exist_ok=True)
    with open(os.path.join(extension_dir, "plugin.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    with open(os.path.join(extension_dir, "mcp_config.json"), "w", encoding="utf-8") as f:
        f.write(json.dumps({"mcpServers": servers}, indent=2, ensure_ascii=False) + "\n")
    print(f"  Generated: {extension_dir}/plugin.json and mcp_config.json "
          f"({len(servers)} MCP servers; left out, needing a key or not mappable: {', '.join(left_out) or 'none'})")
    return servers, left_out


def prefix_antigravity_reference_skills(skills_dir):
    """Give the reference skills the `arckit-` prefix every other skill has.

    Antigravity does not namespace a plugin's skills, so a bare
    `mermaid-syntax` would collide with any other plugin's skill of that name.
    The folder and the `name:` field change together, because the loader
    requires them to match.
    """
    if not os.path.isdir(skills_dir):
        return []
    renamed = []
    for entry in sorted(os.listdir(skills_dir)):
        src = os.path.join(skills_dir, entry)
        if entry.startswith("arckit-") or not os.path.isfile(os.path.join(src, "SKILL.md")):
            continue
        dst = os.path.join(skills_dir, f"arckit-{entry}")
        if os.path.isdir(dst):
            shutil.rmtree(dst)
        os.rename(src, dst)
        skill_md = os.path.join(dst, "SKILL.md")
        with open(skill_md, "r", encoding="utf-8") as f:
            text = f.read()
        text, count = re.subn(rf"(?m)^name:\s*{re.escape(entry)}\s*$", f"name: arckit-{entry}", text, count=1)
        if count != 1:
            raise ValueError(f"{skill_md}: no `name: {entry}` line to rename")
        with open(skill_md, "w", encoding="utf-8") as f:
            f.write(text)
        renamed.append(entry)
    if renamed:
        print(f"  Prefixed {len(renamed)} reference skills: {', '.join(renamed)}")
    return renamed


# Antigravity loads the first 24,000 bytes of a SKILL.md body and drops the rest
# (`agy plugin validate` reports it; the limit is not in the documentation).
ANTIGRAVITY_SKILL_BODY_LIMIT = 24000
ANTIGRAVITY_INSTRUCTIONS_FILE = "instructions.md"
ANTIGRAVITY_LONG_SKILL_BODY = (
    "This command's instructions are longer than Antigravity loads from a skill file, so they are in "
    "`" + ANTIGRAVITY_INSTRUCTIONS_FILE + "`, in this skill's folder.\n\n"
    "Before you do anything else, read `" + ANTIGRAVITY_INSTRUCTIONS_FILE + "` from its first line to its last. "
    "Then follow it exactly as if it were written here. Do not act on a part of it, and do not answer from this "
    "description alone.\n\n"
    "Whatever the user typed after the command is the input those instructions call the arguments.\n"
)


def split_long_antigravity_skills(skills_dir, limit=ANTIGRAVITY_SKILL_BODY_LIMIT):
    """Move a skill body the loader would cut short into a file beside it.

    A skill may read its own folder by a relative path, so the whole body goes
    into `instructions.md` and SKILL.md keeps its frontmatter and a short body
    that says to read that file first. Run after every rewrite, so the body is
    measured as it will ship.
    """
    moved = []
    if not os.path.isdir(skills_dir):
        return moved
    for entry in sorted(os.listdir(skills_dir)):
        skill_md = os.path.join(skills_dir, entry, "SKILL.md")
        if not os.path.isfile(skill_md):
            continue
        with open(skill_md, "r", encoding="utf-8") as f:
            text = f.read()
        if not text.startswith("---\n"):
            continue
        front, body = text[4:].split("\n---\n", 1)
        if len(body.encode("utf-8")) <= limit:
            continue
        with open(os.path.join(skills_dir, entry, ANTIGRAVITY_INSTRUCTIONS_FILE), "w", encoding="utf-8") as f:
            f.write(body.lstrip("\n"))
        with open(skill_md, "w", encoding="utf-8") as f:
            f.write("---\n" + front + "\n---\n\n" + ANTIGRAVITY_LONG_SKILL_BODY)
        moved.append(entry)
    if moved:
        print(f"  Moved {len(moved)} skill bodies over {limit} bytes into {ANTIGRAVITY_INSTRUCTIONS_FILE}")
    return moved


# ArcKit's gates that run in Antigravity, and the modules they import. They are
# copied unchanged; scripts/antigravity/agy-hook.mjs translates Antigravity's
# hook input and output to the Claude Code shapes they are written for.
ANTIGRAVITY_HOOK_MODULES = (
    "validate-arc-filename.mjs",
    "file-protection.mjs",
    "secret-file-scanner.mjs",
    "update-manifest.mjs",
    "hook-utils.mjs",
    "okf-frontmatter.mjs",
)
ANTIGRAVITY_HOOK_ADAPTER = "scripts/antigravity/agy-hook.mjs"
ANTIGRAVITY_RULES_DIR = "scripts/antigravity"
ANTIGRAVITY_RULE_FILES = ("arckit-artefacts.md",)
# Hook matchers are regexes on the tool name. The IDE writes with write_to_file
# and edits with replace_file_content / multi_replace_file_content; the CLI uses
# write_file and edit_file. Matching only the IDE's names meant no check ran in
# the CLI, found in a live `agy -p` run (agy 1.5.14). agy-hook.mjs reads both
# sets of argument names.
ANTIGRAVITY_WRITE_TOOLS = "write_to_file|write_file"
ANTIGRAVITY_EDIT_TOOLS = "replace_file_content|multi_replace_file_content|edit_file"


def generate_antigravity_hooks(plugin_dir, extension_dir):
    """Ship ArcKit's write gates as Antigravity lifecycle hooks.

    Antigravity reads `hooks.json` at the plugin root and runs each command with
    the plugin root as its working directory, so commands use relative paths.
    One adapter call runs every gate for a tool call, so a write costs one
    hook start, not one per gate. The file-name gate applies to new files only,
    as it does in Claude Code.
    """
    hooks_dir = os.path.join(extension_dir, "hooks")
    os.makedirs(hooks_dir, exist_ok=True)
    for name in ANTIGRAVITY_HOOK_MODULES:
        shutil.copy2(os.path.join(plugin_dir, "hooks", name), os.path.join(hooks_dir, name))
    shutil.copy2(ANTIGRAVITY_HOOK_ADAPTER, os.path.join(hooks_dir, "agy-hook.mjs"))

    def handler(mode, gates, timeout):
        return {"type": "command", "command": f"node ./hooks/agy-hook.mjs {mode} {' '.join(gates)}", "timeout": timeout}

    hooks = {
        "arckit-gates": {
            "PreToolUse": [
                {
                    "matcher": ANTIGRAVITY_WRITE_TOOLS,
                    "hooks": [handler("pre", ["validate-arc-filename", "file-protection", "secret-file-scanner"], 30)],
                },
                {
                    "matcher": ANTIGRAVITY_EDIT_TOOLS,
                    "hooks": [handler("pre", ["file-protection", "secret-file-scanner"], 30)],
                },
            ],
        },
        "arckit-manifest": {
            "PostToolUse": [
                {"matcher": ANTIGRAVITY_WRITE_TOOLS, "hooks": [handler("post", ["update-manifest"], 15)]},
            ],
        },
    }
    with open(os.path.join(extension_dir, "hooks.json"), "w", encoding="utf-8") as f:
        json.dump(hooks, f, indent=2)
        f.write("\n")
    print("  Generated: " + os.path.join(extension_dir, "hooks.json") + " (3 gates before a write, the manifest after)")


def generate_antigravity_rules(extension_dir):
    """Copy the rules Antigravity applies while an ArcKit artefact is in context."""
    rules_dir = os.path.join(extension_dir, "rules")
    if os.path.isdir(rules_dir):
        shutil.rmtree(rules_dir)
    os.makedirs(rules_dir)
    for name in ANTIGRAVITY_RULE_FILES:
        shutil.copy2(os.path.join(ANTIGRAVITY_RULES_DIR, name), os.path.join(rules_dir, name))
    print(f"  Generated: {rules_dir} ({len(ANTIGRAVITY_RULE_FILES)} rule)")


def antigravity_agent_name(command_filename):
    """`research.md` -> `arckit-research-agent`. The suffix keeps it apart from the skill of the same command."""
    return antigravity_skill_name(command_filename[:-len('.md')]) + "-agent"


# Scoring a supplier's bid is a judgement the person running it follows and may
# need to answer questions about, so these two stay in the main conversation.
ANTIGRAVITY_INLINE_COMMANDS = frozenset({"evaluate.md", "score.md"})

ANTIGRAVITY_DELEGATING_SKILL_BODY = (
    "This command reads a great deal, so it runs in a subagent to keep that reading out of this conversation.\n\n"
    "1. Start the `{agent}` subagent, which comes with the ArcKit plugin. Give it the user's request word for word, "
    "the absolute path of this workspace, and the project the request is about if you know it.\n"
    "2. Wait for it to finish. Then tell the user what it found and which files it wrote.\n\n"
    "If you cannot start a subagent, read `" + ANTIGRAVITY_INSTRUCTIONS_FILE + "` in this skill's folder from its first "
    "line to its last, and follow it yourself.\n\n"
    "## User Input\n\n```text\n$ARGUMENTS\n```\n"
)


# Claude Code tool -> Antigravity tools. An agent that names a tool Antigravity
# doesn't know never starts: live in the CLI (agy 1.5.14, 30 November 2026) a
# subagent listing `view_content_chunk` failed with 'tool "view_content_chunk" not
# found in registry' and the main agent did the work itself. A probe of the CLI's
# registry the same day, one name at a time:
#   - started a subagent: read_file, edit_file, write_file, run_command,
#     manage_task, search_web, read_url_content, and the IDE's view_file,
#     write_to_file and replace_file_content;
#   - logged 'is deprecated and has no effect': list_dir, find_by_name,
#     grep_search, multi_replace_file_content;
#   - refused: view_content_chunk.
# Only the CLI names are listed: a subagent has run live with them together. The
# IDE's names were accepted one at a time but never beside the CLI name for the
# same tool, and a refusal would stop every subagent, so they wait for a test.
# The IDE itself hasn't been tried and may not know the CLI names. Glob and Grep
# map to read_file, since the CLI's listing and search tools have no effect;
# run_command covers find and rg, so an agent with Glob or Grep must also have
# Bash. Antigravity's guide to moving Claude Code agents across (builtin skill
# migrate-agent-settings) maps WebFetch to search_web only; read_url_content
# (permission name read_url) is added because a subagent without it couldn't open
# a page. MCP tools come through `inheritMcp`.
ANTIGRAVITY_AGENT_TOOL_MAP = {
    "Read": ["read_file"],
    "Glob": ["read_file"],
    "Grep": ["read_file"],
    "Edit": ["edit_file"],
    "MultiEdit": ["edit_file"],
    "Write": ["write_file"],
    "Bash": ["run_command", "manage_task"],
    "WebSearch": ["search_web"],
    "WebFetch": ["search_web", "read_url_content"],
}
ANTIGRAVITY_AGENT_TOOL_ORDER = [
    "read_file", "edit_file", "write_file", "run_command", "manage_task", "search_web", "read_url_content",
]
# Dropped on purpose: no Antigravity equivalent, or reached another way.
ANTIGRAVITY_AGENT_TOOLS_DROPPED = {"TodoWrite", "Agent", "Task"}


def antigravity_agent_tools(agent_path):
    """Antigravity tool names for a Claude Code agent's `tools:` allowlist, in a fixed order.

    Fails on a tool it can't map (other than an MCP tool or a deliberate drop) and on
    an agent left with no file-reading tool: in Antigravity a short or empty list
    means fewer tools than none at all, and nothing else would notice.
    """
    with open(agent_path, "r", encoding="utf-8") as f:
        front, _prompt = extract_frontmatter_and_prompt(f.read())
    claude_tools = front.get("tools") or []
    if isinstance(claude_tools, str):
        claude_tools = [t.strip() for t in claude_tools.split(",")]
    unknown = [t for t in claude_tools
               if t not in ANTIGRAVITY_AGENT_TOOL_MAP and t not in ANTIGRAVITY_AGENT_TOOLS_DROPPED
               and not t.startswith("mcp__")]
    if unknown:
        raise ValueError(f"{agent_path}: no Antigravity tool for {unknown}; add it to ANTIGRAVITY_AGENT_TOOL_MAP")
    wanted = {t for name in claude_tools for t in ANTIGRAVITY_AGENT_TOOL_MAP.get(name, [])}
    if "read_file" not in wanted:
        raise ValueError(f"{agent_path}: its Antigravity subagent would have no tool to read files")
    if {"Glob", "Grep"} & set(claude_tools) and "Bash" not in claude_tools:
        raise ValueError(f"{agent_path}: Glob and Grep need Bash in Antigravity, where run_command does the finding")
    return [t for t in ANTIGRAVITY_AGENT_TOOL_ORDER if t in wanted]


def generate_antigravity_agents(agents_dir, skills_dir, extension_dir):
    """Give each research command a subagent, and make its skill hand the work over.

    On every other non-Claude target a research command carries the whole agent
    prompt inline, because those runtimes cannot start a subagent. Antigravity
    can: a plugin's `agents/<name>.md` is a subagent the main agent may start.
    So the prompt goes into the agent file, the skill becomes a short handover,
    and the full prompt also stays beside the skill as `instructions.md` for a
    session where no subagent can be started. Run after the skills are final.

    The agent takes the plugin's MCP servers (`inheritMcp`) and the Antigravity
    tools that match its Claude Code `tools:` list (`antigravity_agent_tools`).
    Antigravity gives an agent with no `tools` only a small read-only set, so
    without the list a subagent can search but can't write its report. It is
    not offered as a session agent.
    """
    out_dir = os.path.join(extension_dir, "agents")
    if os.path.isdir(out_dir):
        shutil.rmtree(out_dir)
    os.makedirs(out_dir)
    made = []
    agent_map = build_agent_map(agents_dir)
    for command_filename in sorted(agent_map):
        if command_filename in ANTIGRAVITY_INLINE_COMMANDS:
            continue
        skill = antigravity_skill_name(command_filename[:-len('.md')])
        skill_md = os.path.join(skills_dir, skill, "SKILL.md")
        if not os.path.isfile(skill_md):
            continue
        with open(skill_md, "r", encoding="utf-8") as f:
            text = f.read()
        front, body = text[4:].split("\n---\n", 1)
        instructions = os.path.join(skills_dir, skill, ANTIGRAVITY_INSTRUCTIONS_FILE)
        if os.path.isfile(instructions):
            with open(instructions, "r", encoding="utf-8") as f:
                body = f.read()
        body = body.lstrip("\n")
        # A skill is given what the user typed in place of this; a subagent is given it by the main agent.
        agent_body = body.replace("$ARGUMENTS", "the request you were given")
        description = str(yaml.safe_load(front).get("description") or "").strip().rstrip(".")
        agent = antigravity_agent_name(command_filename)
        agent_front = "\n".join([
            "---",
            f"name: {agent}",
            "description: " + json.dumps(
                f"{description}. Does the reading and the writing for /{skill} in its own context and reports back."
            ),
            "mainAgent: false",
            "subagent: true",
            "model: inherit",
            "tools: [" + ", ".join(antigravity_agent_tools(agent_map[command_filename][0])) + "]",
            "inheritMcp: true",
            "---",
            "",
        ])
        with open(os.path.join(out_dir, agent + ".md"), "w", encoding="utf-8") as f:
            f.write(agent_front + "\n" + agent_body)
        with open(instructions, "w", encoding="utf-8") as f:
            f.write(body)
        with open(skill_md, "w", encoding="utf-8") as f:
            f.write("---\n" + front + "\n---\n\n" + ANTIGRAVITY_DELEGATING_SKILL_BODY.format(agent=agent))
        made.append(agent)
    print(f"  Generated: {out_dir} ({len(made)} subagents; their skills hand the work over)")
    return made


def rewrite_antigravity_skills(skills_dir):
    """Rewrite Claude Code-specific references for the Antigravity plugin."""
    if not os.path.isdir(skills_dir):
        return
    count = 0
    for root, _dirs, files in os.walk(skills_dir):
        for filename in files:
            if not filename.endswith(".md"):
                continue
            filepath = os.path.join(root, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            rewritten = _rewrite_skill_content(
                content,
                skill_dir_name=os.path.basename(root),
                invocation_fn=antigravity_skill_invocation,
                platform_label="Antigravity",
                plugin_root_prefix=".arckit",
            )
            if rewritten != content:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(rewritten)
                count += 1
    if count:
        print(f"  Rewrote {count} skill files for Antigravity skill invocation format")


def rewrite_kimi_skills(skills_dir):
    """Rewrite Claude Code-specific references for the Kimi extension.

    Shares its implementation with the Codex rewriter via
    _rewrite_skill_content; only the invocation format, platform label and
    plugin-root prefix differ.
    """
    if not os.path.isdir(skills_dir):
        return

    count = 0
    for root, _dirs, files in os.walk(skills_dir):
        for filename in files:
            if not filename.endswith(".md"):
                continue
            filepath = os.path.join(root, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()

            original = content
            content = _rewrite_skill_content(
                content,
                skill_dir_name=os.path.basename(root),
                invocation_fn=kimi_skill_invocation,
                platform_label="Kimi",
                plugin_root_prefix=".arckit",
            )

            if content != original:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(content)
                count += 1

    if count:
        print(f"  Rewrote {count} skill files for Kimi skill invocation format")


def rewrite_vibe_skills(skills_dir):
    """Rewrite /arckit:X command references in every Vibe skill file.

    Covers the generated command skills and the copied reference skills
    (architecture-workflow, wardley-mapping and the rest), so a skill never
    tells the user to run a Claude-only /arckit:X command.
    """
    if not os.path.isdir(skills_dir):
        return

    count = 0
    for root, _dirs, files in os.walk(skills_dir):
        for filename in files:
            if not filename.endswith(".md"):
                continue
            filepath = os.path.join(root, filename)
            with open(filepath, "r", encoding="utf-8") as f:
                content = f.read()
            rewritten = expand_plugin_root(rewrite_vibe_command_invocations(content), "${VIBE_EXTENSION_ROOT}")
            if rewritten != content:
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(rewritten)
                count += 1

    if count:
        print(f"  Rewrote {count} skill files for Vibe skill invocation format")


def generate_gemini_agents(agents_dir, output_dir):
    """Generate Gemini CLI sub-agent markdown files from Claude Code agents.

    Reads each arckit-{name}.md from agents_dir, converts the YAML frontmatter
    (keeping name/description, dropping model, adding max_turns/timeout_mins),
    rewrites paths and Read instructions for Gemini, prepends the extension
    file access block, and writes to output_dir.
    """
    if not os.path.isdir(agents_dir):
        print(f"  Skipped: {agents_dir} not found")
        return

    os.makedirs(output_dir, exist_ok=True)
    gemini_path_prefix = "~/.gemini/extensions/arckit"
    count = 0

    for filename in sorted(os.listdir(agents_dir)):
        if not (filename.startswith("arckit-") and filename.endswith(".md")):
            continue

        agent_path = os.path.join(agents_dir, filename)
        if is_subagent_file(agent_path):
            continue
        with open(agent_path, "r", encoding="utf-8") as f:
            content = f.read()

        frontmatter, prompt = extract_frontmatter_and_prompt(content)

        # Build Gemini frontmatter: keep name/description, drop model,
        # add Gemini-specific fields
        gemini_fm = {}
        if "name" in frontmatter:
            gemini_fm["name"] = frontmatter["name"]
        if "description" in frontmatter:
            gemini_fm["description"] = frontmatter["description"]
        gemini_fm["max_turns"] = 25
        gemini_fm["timeout_mins"] = 10

        # Rewrite paths: ${CLAUDE_PLUGIN_ROOT} -> ~/.gemini/extensions/arckit
        # ($HOME/... where the path opens a double-quoted string).
        prompt = expand_plugin_root(prompt, gemini_path_prefix)
        prompt = rewrite_user_config_placeholders(prompt)

        # Rewrite Read instructions to shell commands
        prompt = re.sub(
            r"Read `(" + re.escape(gemini_path_prefix) + r"/[^`]+)`",
            r"Run `cat \1` to read the file",
            prompt,
        )

        # Prepend extension file access block
        prompt = EXTENSION_FILE_ACCESS_BLOCK + prompt

        # Serialize frontmatter with yaml for correct multi-line handling
        fm_str = yaml.dump(gemini_fm, default_flow_style=False, sort_keys=False).rstrip()
        output_content = f"---\n{fm_str}\n---\n\n{prompt}\n"

        out_path = os.path.join(output_dir, filename)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(output_content)
        print(f"  {filename}")
        count += 1

    print(f"  Generated {count} Gemini sub-agent files in {output_dir}")


def generate_gemini_hooks(output_dir):
    """Generate hooks.json for Gemini CLI extension.

    Creates extensions/arckit-gemini/hooks/hooks.json which tells Gemini CLI
    which hook scripts to run for each lifecycle event.
    """
    hooks_dir = os.path.join(output_dir, "hooks")
    os.makedirs(hooks_dir, exist_ok=True)

    hooks_config = {
        "hooks": {
            "SessionStart": [
                {
                    "hooks": [
                        {
                            "type": "command",
                            "command": "python3 ${extensionPath}/hooks/scripts/session-start.py",
                            "name": "ArcKit Session Init",
                            "timeout": 5000,
                            "description": "Inject ArcKit version and project context",
                        }
                    ]
                }
            ],
            "BeforeAgent": [
                {
                    "hooks": [
                        {
                            "type": "command",
                            "command": "python3 ${extensionPath}/hooks/scripts/context-inject.py",
                            "name": "ArcKit Context",
                            "timeout": 10000,
                            "description": "Inject project context before agent planning",
                        }
                    ]
                }
            ],
            "BeforeTool": [
                {
                    "matcher": "write_file",
                    "hooks": [
                        {
                            "type": "command",
                            "command": "python3 ${extensionPath}/hooks/scripts/validate-filename.py",
                            "name": "ARC Filename Validator",
                            "timeout": 5000,
                            "description": "Validate ARC-xxx filename convention",
                        }
                    ],
                },
                {
                    "matcher": "write_file|edit_file",
                    "hooks": [
                        {
                            "type": "command",
                            "command": "python3 ${extensionPath}/hooks/scripts/file-protection.py",
                            "name": "File Protection",
                            "timeout": 5000,
                            "description": "Protect ArcKit system files from modification",
                        }
                    ],
                },
            ],
            "AfterTool": [
                {
                    "matcher": "write_file",
                    "hooks": [
                        {
                            "type": "command",
                            "command": "python3 ${extensionPath}/hooks/scripts/update-manifest.py",
                            "name": "Manifest Updater",
                            "timeout": 5000,
                            "description": "Update manifest.json after writing project files",
                        }
                    ]
                }
            ],
        }
    }

    hooks_path = os.path.join(hooks_dir, "hooks.json")
    with open(hooks_path, "w", encoding="utf-8") as f:
        json.dump(hooks_config, f, indent=2)
        f.write("\n")

    print(f"  Generated: {hooks_path}")


def generate_gemini_policies(output_dir):
    """Generate policies/rules.toml for Gemini CLI extension."""
    policies_dir = os.path.join(output_dir, "policies")
    os.makedirs(policies_dir, exist_ok=True)

    rules = '''\
# ArcKit Gemini Extension Policies
# Auto-generated by scripts/converter.py

# Protect ArcKit extension files from modification
[[rules]]
description = "Prevent modification of ArcKit extension system files"
when = "tool_name in ['write_file', 'edit_file'] and '~/.gemini/extensions/arckit/' in tool_input.get('path', '')"
decision = "deny"
reason = "Cannot modify ArcKit extension files. These are managed by the extension."

# Warn on potential secret patterns in file content
[[rules]]
description = "Warn when writing files containing potential secrets"
when = "tool_name == 'write_file' and any(p in tool_input.get('content', '') for p in ['PRIVATE KEY', 'password=', 'secret=', 'api_key='])"
decision = "ask"
reason = "File content may contain secrets. Please confirm this is intentional."
'''

    rules_path = os.path.join(policies_dir, "rules.toml")
    with open(rules_path, "w", encoding="utf-8") as f:
        f.write(rules)
    print(f"  Generated: {rules_path}")


def generate_copilot_agents(agents_dir, output_dir):
    """Generate Copilot custom agent .agent.md files from Claude Code agents."""
    if not os.path.isdir(agents_dir):
        print(f"  Skipped: {agents_dir} not found")
        return

    os.makedirs(output_dir, exist_ok=True)
    count = 0

    for filename in sorted(os.listdir(agents_dir)):
        if not (filename.startswith("arckit-") and filename.endswith(".md")):
            continue

        agent_path = os.path.join(agents_dir, filename)
        if is_subagent_file(agent_path):
            continue
        with open(agent_path, "r", encoding="utf-8") as f:
            content = f.read()

        frontmatter, prompt = extract_frontmatter_and_prompt(content)

        copilot_fm = {}
        if "name" in frontmatter:
            copilot_fm["name"] = frontmatter["name"]
        if "description" in frontmatter:
            desc = frontmatter["description"].strip().split("\n")[0].strip()
            copilot_fm["description"] = desc
        copilot_fm["tools"] = _copilot_tools_for_prompt(prompt)
        copilot_fm["user-invocable"] = False

        prompt = prompt.replace("${CLAUDE_PLUGIN_ROOT}", ".arckit")
        prompt = prompt.replace(CONTEXT_HOOK_NOTE, CONTEXT_HOOK_REPLACEMENT)
        prompt = rewrite_user_config_placeholders(prompt)
        prompt = rewrite_copilot_command_invocations(prompt)

        fm_str = yaml.dump(copilot_fm, default_flow_style=False, sort_keys=False).rstrip()
        out_filename = filename.replace(".md", ".agent.md")
        output_content = f"---\n{fm_str}\n---\n\n{prompt}\n"

        out_path = os.path.join(output_dir, out_filename)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(output_content)
        print(f"  {out_filename}")
        count += 1

    print(f"  Generated {count} Copilot agent files in {output_dir}")


def generate_copilot_instructions(output_path):
    """Generate copilot-instructions.md for Copilot repos using ArcKit."""
    content = """\
# ArcKit Enterprise Architecture Toolkit

This project uses ArcKit for architecture governance. Available commands
are in `.github/prompts/arckit-*.prompt.md` (type `/` in Copilot Chat).

## Conventions

- All architecture artifacts go in `projects/` directories (e.g., `projects/001-project-name/`)
- Use `bash .arckit/scripts/bash/create-project.sh --json` to create numbered project dirs
- Use `node .arckit/scripts/generate-document-id.mjs` for document IDs (e.g., ARC-001-REQ-v1.0)
- Templates are in `.arckit/templates/` (custom overrides in `.arckit/templates-custom/`)
- Always write large documents to files, not into the reply
- Show only a summary to the user after generating artifacts

## Document ID Format

`ARC-{project}-{type}-v{version}` (e.g., `ARC-001-REQ-v1.0`)

## Requirement ID Prefixes

- BR-xxx: Business Requirements
- FR-xxx: Functional Requirements
- NFR-xxx: Non-Functional Requirements (NFR-P-xxx Performance, NFR-SEC-xxx Security)
- INT-xxx: Integration Requirements
- DR-xxx: Data Requirements

## Project Structure

```text
projects/
├── 000-global/          # Cross-project artifacts (principles, policies)
└── 001-project-name/    # Numbered project directories
    ├── ARC-001-REQ-v1.0.md
    ├── ARC-001-STKE-v1.0.md
    ├── external/        # Reference documents
    └── vendors/         # Vendor evaluations
```
"""
    os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"  Generated: {output_path}")


if __name__ == "__main__":
    if sys.argv[1:] == ["--check-runtime-assets"]:
        drift = runtime_asset_drift(Path.cwd())
        if drift:
            print("Missing or stale declared runtime assets:\n  " + "\n  ".join(drift), file=sys.stderr)
            sys.exit(1)
        print("Declared runtime assets match all generated targets.")
        sys.exit(0)
    if sys.argv[1:]:
        print("Usage: converter.py [--check-runtime-assets]", file=sys.stderr)
        sys.exit(2)
    commands_dirs = [os.path.join(src, "commands") for src in PLUGIN_SOURCES]
    agents_dir = "plugins/arckit-claude/agents/"
    plugin_dir = "plugins/arckit-claude"  # for downstream functions that only touch core

    print(
        "Converting plugin commands to Codex, OpenCode, Gemini, and Copilot extension formats..."
    )
    print()
    print(f"Sources:      {len(PLUGIN_SOURCES)} plugin dirs")
    for src in PLUGIN_SOURCES:
        cmd_count = (
            len([f for f in os.listdir(os.path.join(src, "commands"))
                 if f.endswith(".md")])
            if os.path.isdir(os.path.join(src, "commands")) else 0
        )
        print(f"  {src}: {cmd_count} commands")
    print(f"Agents:       {agents_dir}")
    for config in AGENT_CONFIG.values():
        ext_dir = config.get("extension_dir")
        if ext_dir:
            print(f"{config['name'] + ' Ext:':14s}{ext_dir}/")
    print()

    # Copy extension supporting files BEFORE convert so reference skills
    # are in place before command skills are generated on top
    print("Copying extension supporting files...")
    copy_extension_files(PLUGIN_SOURCES)

    print()
    counts = convert(commands_dirs, agents_dir)

    # Post-processing: copy commands and agents to extension directories
    for agent_id, config in AGENT_CONFIG.items():
        ext_dir = config.get("extension_dir")
        if not ext_dir:
            continue

        if config.get("copy_commands_to_extension"):
            ext_commands_dir = os.path.join(ext_dir, "commands")
            src_dir = config["output_dir"]
            replace_generated_commands(src_dir, ext_commands_dir)
            if os.path.isdir(src_dir):
                print(
                    f"  Copied {counts[agent_id]} commands to {config['name']} extension: {ext_commands_dir}"
                )

        if config.get("copy_agents_to_extension"):
            # Copy agents to local dir (sibling of output_dir) and extension dir
            local_agents_dir = os.path.join(
                os.path.dirname(config["output_dir"]), "agents"
            )
            ext_agents_dir = os.path.join(ext_dir, "agents")
            agent_output_dirs = {local_agents_dir, ext_agents_dir}
            for agent_output_dir in agent_output_dirs:
                if os.path.isdir(agent_output_dir):
                    shutil.rmtree(agent_output_dir)
                os.makedirs(agent_output_dir, exist_ok=True)
            if os.path.isdir(agents_dir):
                for filename in sorted(os.listdir(agents_dir)):
                    if filename.startswith("arckit-") and filename.endswith(".md"):
                        src_agent = os.path.join(agents_dir, filename)
                        if is_subagent_file(src_agent):
                            continue
                        copy_agent_stripped(
                            src_agent,
                            os.path.join(local_agents_dir, filename),
                            config,
                        )
                        copy_agent_stripped(
                            src_agent,
                            os.path.join(ext_agents_dir, filename),
                            config,
                        )
                print(
                    f"  Copied agents to {local_agents_dir} and {ext_agents_dir}"
                )

    print()
    print("Generating Codex extension config...")
    generate_codex_plugin_manifest("extensions/arckit-codex")
    generate_codex_mcp_json(
        os.path.join(plugin_dir, ".mcp.json"),
        "extensions/arckit-codex/.mcp.json",
    )
    generate_codex_config_toml(
        os.path.join(plugin_dir, ".mcp.json"),
        agents_dir,
        "extensions/arckit-codex/config.toml",
    )
    generate_agent_toml_files(
        agents_dir,
        "extensions/arckit-codex/agents",
        path_prefix=".arckit",
    )

    print()
    print("Rewriting Codex extension skills for Codex command format...")
    rewrite_codex_skills("extensions/arckit-codex/skills")

    print()
    print("Generating Gemini CLI sub-agents...")
    generate_gemini_agents(agents_dir, "extensions/arckit-gemini/agents")

    print()
    print("Generating Gemini extension hooks...")
    generate_gemini_hooks("extensions/arckit-gemini")

    print()
    print("Generating Gemini extension policies...")
    generate_gemini_policies("extensions/arckit-gemini")

    print()
    print("Generating Copilot custom agents...")
    generate_copilot_agents(agents_dir, "extensions/arckit-copilot/agents")

    print()
    print("Generating Copilot instructions...")
    generate_copilot_instructions("extensions/arckit-copilot/copilot-instructions.md")

    print()
    print("Generating Mistral Vibe extension config...")
    copy_reference_skills(
        os.path.join(plugin_dir, "skills"),
        "extensions/arckit-vibe/skills",
    )
    rewrite_vibe_skills("extensions/arckit-vibe/skills")
    vibe_version = "0.0.0"
    vibe_version_path = "extensions/arckit-vibe/VERSION"
    if os.path.isfile(vibe_version_path):
        with open(vibe_version_path, "r", encoding="utf-8") as f:
            vibe_version = f.read().strip() or vibe_version
    vibe_agent_files = generate_vibe_agent_toml_files(
        agents_dir,
        "extensions/arckit-vibe/agents",
        version=vibe_version,
    )
    generate_vibe_config_toml(
        "extensions/arckit-vibe/vibe-config.toml",
        vibe_version,
        vibe_agent_files,
    )

    print()
    print("Generating Kimi Code CLI extension config...")
    kimi_version = "0.0.0"
    kimi_version_path = "extensions/arckit-kimi/VERSION"
    if os.path.isfile(kimi_version_path):
        with open(kimi_version_path, "r", encoding="utf-8") as f:
            kimi_version = f.read().strip() or kimi_version
    generate_kimi_plugin_json(
        os.path.join(plugin_dir, ".mcp.json"),
        kimi_version,
        "extensions/arckit-kimi/kimi.plugin.json",
    )
    # Copy every hook script plus the Kimi adapter so the wired hooks — and
    # their hook-to-hook imports (hook-utils, project-context-builder,
    # session-nudge, wardley-tidy, okf-frontmatter, ...) — resolve inside the
    # extension. config/doc-types.mjs is already copied via the config dir.
    kimi_hooks_dst = "extensions/arckit-kimi/hooks"
    os.makedirs(kimi_hooks_dst, exist_ok=True)
    kimi_hooks_src = os.path.join(plugin_dir, "hooks")
    kimi_hook_count = 0
    for hook_file in sorted(os.listdir(kimi_hooks_src)):
        if hook_file.endswith(".mjs"):
            shutil.copy2(
                os.path.join(kimi_hooks_src, hook_file),
                os.path.join(kimi_hooks_dst, hook_file),
            )
            kimi_hook_count += 1
    print(
        f"  Copied {kimi_hook_count} hook scripts "
        f"(incl. kimi-hook-adapter.mjs) to {kimi_hooks_dst}"
    )
    copy_reference_skills(
        os.path.join(plugin_dir, "skills"),
        "extensions/arckit-kimi/skills",
    )

    print()
    print("Rewriting Kimi extension skills for Kimi command format...")
    rewrite_kimi_skills("extensions/arckit-kimi/skills")

    print()
    print("Generating Antigravity plugin config...")
    antigravity_version = "0.0.0"
    antigravity_version_path = "extensions/arckit-antigravity/VERSION"
    if os.path.isfile(antigravity_version_path):
        with open(antigravity_version_path, "r", encoding="utf-8") as f:
            antigravity_version = f.read().strip() or antigravity_version
    generate_antigravity_plugin(
        os.path.join(plugin_dir, ".mcp.json"),
        antigravity_version,
        "extensions/arckit-antigravity",
    )
    copy_reference_skills(
        os.path.join(plugin_dir, "skills"),
        "extensions/arckit-antigravity/skills",
    )
    prefix_antigravity_reference_skills("extensions/arckit-antigravity/skills")
    rewrite_antigravity_skills("extensions/arckit-antigravity/skills")
    split_long_antigravity_skills("extensions/arckit-antigravity/skills")
    generate_antigravity_agents(
        os.path.join(plugin_dir, "agents"),
        "extensions/arckit-antigravity/skills",
        "extensions/arckit-antigravity",
    )
    generate_antigravity_hooks(plugin_dir, "extensions/arckit-antigravity")
    generate_antigravity_rules("extensions/arckit-antigravity")
    # The logo the plugin list shows; without one it gets a generic icon. The Marketplace asks for a
    # square icon with about 10% transparent padding that reads on light and dark themes alike.
    os.makedirs("extensions/arckit-antigravity/assets", exist_ok=True)
    shutil.copy2("docs/assets/ArcKit_Plugin_Icon.svg", "extensions/arckit-antigravity/assets/logo.svg")

    print()
    total = sum(counts.values())
    parts = " + ".join(
        f"{counts[aid]} {cfg['name']}" for aid, cfg in AGENT_CONFIG.items()
    )
    print(f"Generated {parts} = {total} total files.")

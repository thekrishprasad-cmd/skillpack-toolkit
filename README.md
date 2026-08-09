# Skillpack Toolkit

Free, open-source CLI to scaffold and validate Claude Agent Skill (`SKILL.md`) files — for Claude Code, OpenClaw, and anything else using the Agent Skills format.

📖 **[Guides: how to write a SKILL.md, frontmatter reference, and real examples →](https://thekrishprasad-cmd.github.io/skillpack-toolkit/)**

## Why

`SKILL.md` frontmatter has strict, easy-to-miss rules: `name` must be ≤64 chars, lowercase letters/digits/hyphens only, and can't contain "anthropic" or "claude"; `description` must be non-empty, ≤1024 chars, and free of XML tags. Nothing tells you when you've broken one of these until the skill silently fails to trigger. This CLI catches it before that happens.

## Install

```bash
npm install -g skillpack-toolkit
# or run directly:
npx skillpack-toolkit validate ./my-skill
```

## Usage

```bash
# Scaffold a new skill with valid frontmatter
skillpack init my-new-skill --description "What it does and when to use it."

# Validate one file or a whole directory, recursively
skillpack validate ./my-new-skill
skillpack validate ./skills
```

`validate` checks:

- `name`: present, ≤64 chars, lowercase letters/digits/hyphens only, no `anthropic`/`claude`
- `description`: present, non-empty, ≤1024 chars, no XML tags, third-person phrasing
- Body length (warns past 500 lines — split into reference files instead)
- Reference depth (warns if a linked `.md` file itself links further `.md` files — spec asks references to stay one level deep from `SKILL.md`)

## Example

One sample skill template is included in `templates/` so you can see the format. It passes `skillpack validate` as-is.

## More templates

A pack of 8 production-ready, tested skill templates (commit messages, PR review, bug triage, dependency audits, onboarding docs, changelogs, API-doc summarizing, test debugging) is available on [Gumroad](https://auraquest70.gumroad.com/l/nrimqk) (pay what you want) if you want ready-to-use skills instead of writing your own from scratch. The CLI here is free either way.

## License

MIT

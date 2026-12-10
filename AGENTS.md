# AGENTS.md — agents4designers-skills

Read by Codex, Cursor, pi, Hermes and opencode through `AGENTS.md`, and by Claude Code via `CLAUDE.md`. Keep it small and evergreen.

## Project

**agents4designers-skills** is a library of design skills for coding agents, picked by a designer. Each skill is one folder in the open [Agent Skills](https://agentskills.io/specification) format, so it installs into any agent that reads that format with [`npx skills`](https://github.com/vercel-labs/skills).

There is no build. The repo is Markdown, plus the helper scripts a skill ships in its own folder.

## Layout

- `skills/<category>/<skill>/SKILL.md`: one folder per skill. Its `references/`, `scripts/`, `assets/` and `evals/` sit beside it.
- Categories today: `interface`, `motion`, `icons`, `workflow`. A category is only a folder for people; agents see one flat list of skill names.
- `README.md`: the skills table first, then the install prompt. Keep it slim; rules live here.

## Adding a skill of our own

1. **Pick the category.** If none fits, add a folder under `skills/`. The installer finds a skill up to three folders below `skills/`.
2. **Name it.** The folder name equals `name`: lowercase letters, digits and single hyphens, at most 64 characters. A name never repeats across categories.
3. **Frontmatter is `name` and `description` only.** The description says what the skill does and when to use it, in at most 1,024 characters. No keys for one agent.
4. **Keep `SKILL.md` under 500 lines.** Move the rest to `references/` or `scripts/` and link it from `SKILL.md`.
5. **Write for every agent.** Name no tool from one agent ("the Read tool", "the Task tool"). Name no home-folder path to the skill; refer to bundled files relative to the skill folder (`scripts/x.py`, `<skill-folder>/scripts/x.py`).
6. **Add its row** to the README skills table, under its category's rows. Write **Original** in **Source**: the skill was written for this library. A contributor adds their handle, as in `Original, by @handle`.
7. **Run the checks** below.

## Borrowed skills

A skill from someone else's repo is kept the way its author ships it.

- **Copy it byte-for-byte** from upstream, including keys and files meant for one agent (such as `agents/openai.yaml`).
- **Put the author's licence in the folder** as `LICENSE.txt`, so the credit travels with every install.
- **Link the source** in the README skills table's **Source** column, and record it in the table below.
- **Edit it only when it is needed here**, and list every change in **Changes here**. The table then marks it `adapted`.
- **Update it** by copying the new upstream version, then reapplying the listed changes.

| Skill | Source | Commit | Changes here |
|---|---|---|---|
| `better-interface` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-interface` | `db4bc36` | none |
| `better-accessibility` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-accessibility` | `db4bc36` | none |
| `better-layout` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-layout` | `db4bc36` | none |
| `better-writing` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-writing` | `db4bc36` | none |
| `better-typography` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-typography` | `db4bc36` | none |
| `better-colors` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-colors` | `db4bc36` | none |
| `better-ui` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-ui` | `db4bc36` | none |
| `better-motion` | [`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) `skills/better-motion` | `db4bc36` | none |
| `apple-design` | [`emilkowalski/skills`](https://github.com/emilkowalski/skills) `skills/apple-design` | `5feb474` | The description sends app-icon work to `apple-icon-design`. No "Initial Response" block. The measuring pointer names `web-perf` instead of `../animation-performance/SKILL.md`. |

## Checks before a skill lands

```sh
# every skill is found, with its name and description
DISABLE_TELEMETRY=1 npx -y skills add . --list

# it installs where each agent looks (run in an empty scratch folder)
DISABLE_TELEMETRY=1 npx -y skills add <path-to-this-repo> --skill <name> \
  -a claude-code -a codex -a cursor -a hermes-agent -a pi -y --copy
```

Then ask an agent "what skills are available?" and confirm the new skill is in the list.

## Conventions

- **No secrets** in any skill. A skill reads a token from an env var or a file the user owns, and never prints it.
- **No commits or pushes unless asked.**
- **Keep the README skills table true.** Adding, moving, renaming or removing a skill updates its row in the same change.

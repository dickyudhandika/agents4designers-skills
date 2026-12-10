<div align="center">
  <!-- TODO: hero image pending. Drop it at assets/readme-hero.png and replace this comment with:
  <img src="assets/readme-hero.png" alt="agents4designers-skills — design skills for coding agents." />
  -->

  <h1>agents4designers-skills</h1>

  <h3>Design skills for coding agents, picked by a designer</h3>

  <p>
    Interface review, motion, Apple-style icons and workflow retros, each one a plain skill folder.<br />
    One install for Claude Code, Codex, Cursor, Hermes and pi.
  </p>

  <p>
    <strong>Works in any agent</strong>
    &nbsp;·&nbsp;
    <strong>Sorted by category</strong>
    &nbsp;·&nbsp;
    <strong>Sources credited</strong>
    &nbsp;·&nbsp;
    <strong>MIT</strong>
  </p>

  <p>
    <a href="https://github.com/dickyudhandika/agents4designers-skills/stargazers"><img src="https://img.shields.io/github/stars/dickyudhandika/agents4designers-skills" alt="GitHub stars" /></a>
    <a href="https://github.com/dickyudhandika/agents4designers-skills/commits/main"><img src="https://img.shields.io/github/last-commit/dickyudhandika/agents4designers-skills" alt="Last commit" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/dickyudhandika/agents4designers-skills" alt="License" /></a>
  </p>

  <p>
    <a href="#skills-at-a-glance">📚 Catalog</a>
    &nbsp;·&nbsp;
    <a href="#quick-start">🚀 Quick Start</a>
    &nbsp;·&nbsp;
    <a href="#agent-support">🧭 Agent support</a>
    &nbsp;·&nbsp;
    <a href="AGENTS.md">🧩 Add a skill</a>
  </p>
</div>

---

## Why this library?

Good design skills are scattered. Each one lives in a different repo, installs into a different folder, and works in one agent but not the next.

- **The skills you like** are spread across GitHub repos, gists and one laptop's `~/.claude/skills`.
- **Each agent looks somewhere else**: `.claude/skills`, `.agents/skills`, `~/.cursor/skills`, `~/.hermes/skills`.
- **A copied skill loses its author.** A few months later nobody knows where it came from, or what changed upstream.
- **A skill written for one agent** names that agent's tools and quietly breaks in the next.
- **A flat folder of forty skills** gives no way to find the motion one.

Picked from real design work, not from a list.

| Without a library | The catch |
|---|---|
| Install from each source repo | A different command and folder for every repo and every agent |
| Copy skills by hand | The author and licence are lost, and local edits go unnoticed |
| Keep them in one agent's folder | Codex, Cursor, Hermes and pi never see them |
| **This library** | One repo, sorted by category, every skill in the open Agent Skills format, every borrowed skill credited with its author's licence beside it |

## How it works

The library connects three parts:

1. **`skills/<category>/<skill>/SKILL.md`**: each skill is one folder in the open [Agent Skills](https://agentskills.io/specification) format: a `SKILL.md` with a `name` and a `description`, plus any `references/`, `scripts/` or `assets/` it needs.
2. **The installer**: [`npx skills`](https://github.com/vercel-labs/skills) finds every skill under `skills/`, asks which agents you use, and puts each skill where that agent looks.
3. **Your agent**: reads only each skill's `name` and `description` up front, and loads the rest when a request matches.

```text
pick skills → npx skills add → agent reads the descriptions → loads a skill when the task matches
```

- **Categories** are folders for people. Agents see one flat list of skill names, so a name never repeats across categories.
- **Borrowed skills** are kept the way their authors ship them, with the author's licence in the folder as `LICENSE.txt`. One that was edited here says so, and [`AGENTS.md`](AGENTS.md#borrowed-skills) lists every change.
- **Skills written here** use only `name` and `description` in their frontmatter and name no tool from one agent, so the strictest reader still loads them.

## What this is not

It is not an agent, a plugin or a framework. There is no build and nothing to run: it is a folder of Markdown, plus the helper scripts a skill ships in its own folder. It does not pick your agent or your model.

## Quick Start

### 1. Install the skills

Run this from your project:

```sh
npx skills add dickyudhandika/agents4designers-skills
```

Pick the skills and the agents. Skills go into the current project by default; add `-g` to make them available in every project.

### 2. Or pick one skill for one agent

```sh
npx skills add dickyudhandika/agents4designers-skills --skill apple-design -a claude-code
```

Repeat `-a` for more agents: `claude-code`, `codex`, `cursor`, `hermes-agent`, `pi`.

### 3. Check it loaded

Ask your agent "what skills are available?". Every skill you installed should be in the list.

### 4. Keep them current

```sh
npx skills update
```

> **No Node?** Copy a skill folder into your agent's folder from the table under [Agent support](#agent-support). The folder is the whole skill.

## Requirements

| Component | Requirements |
|-----------|-------------|
| **Agent** | Any agent that reads Agent Skills: Claude Code, Codex, Cursor, Hermes Agent, pi, and the others `npx skills` supports |
| **Installer** | Node.js 22.20 or later for `npx skills`; or copy the folders by hand |
| **`apple-icon-design`** | Figma Desktop with figma-console-mcp and its Desktop Bridge plugin, or the official Figma MCP; Node.js for its scripts |
| **`review-session`** | Python 3 and git; it also reads Claude Code transcripts when they exist |

## Agent support

| Agent | `-a` id | Project folder | Global folder (`-g`) |
|---|---|---|---|
| Claude Code | `claude-code` | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `codex` | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `cursor` | `.agents/skills/` | `~/.cursor/skills/` |
| Hermes Agent | `hermes-agent` | `.hermes/skills/` | `~/.hermes/skills/` |
| pi | `pi` | `.agents/skills/` | `~/.agents/skills/` |

Each skill installs flat, as `<folder>/<skill>/`, whatever its category here. In Hermes it sits beside Hermes' own category folders.

## What's included

- **Eleven skills in four categories**: the full `better-*` interface family, motion, Apple-style icons and workflow retros.
- **One format for every agent**: each `SKILL.md` has a lowercase `name` that matches its folder, a `description` of at most 1,024 characters, and fewer than 500 lines.
- **Credited sources**: a borrowed skill links its repo in the catalog and carries its author's licence.
- **Rules for adding a skill**: [`AGENTS.md`](AGENTS.md), read by every agent that opens this repo.

### What you get

```text
README.md              # this file: why, install, catalog
AGENTS.md              # how to add, borrow or edit a skill; read by every agent
CLAUDE.md              # imports AGENTS.md for Claude Code
LICENSE                # MIT, for the skills written here
.gitignore
skills/
  interface/
    better-interface/      # one ranked review across seven design domains
    better-accessibility/  # keyboard, focus, ARIA, forms, zoom (WCAG 2.2)
    better-layout/         # grouping, alignment, reading order, responsive structure
    better-writing/        # interface copy: labels, errors, empty states
    better-typography/     # type scale, spacing, wrapping, truncation
    better-colors/         # palettes, semantic tokens, contrast
    better-ui/             # radius, optical alignment, shadows, icon states
  motion/
    better-motion/         # what to animate, with exact values
    apple-design/          # Apple-style fluid motion and design foundations for the web
  icons/
    apple-icon-design/     # Apple-style app icons built in Figma
  workflow/
    review-session/        # a retro on how the work went
```

## Skills at a Glance

### Interface

| Skill | What it does | Source |
|---|---|---|
| [`better-interface`](skills/interface/better-interface/SKILL.md) | Reviews a screen, flow or whole interface across accessibility, layout, writing, typography, colour, UI polish and motion, and returns one ranked report | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`better-accessibility`](skills/interface/better-accessibility/SKILL.md) | Reviews and fixes keyboard and focus behaviour, ARIA, accessible names, forms, screen-reader announcements, motion and zoom against WCAG 2.2 | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`better-layout`](skills/interface/better-layout/SKILL.md) | Sets grouping, alignment, reading order, responsive structure and room for translated text, so a layout holds up when it is resized, translated or mirrored | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`better-writing`](skills/interface/better-writing/SKILL.md) | Writes and reviews interface copy, from labels and errors to empty states and confirmations, in the product's voice | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`better-typography`](skills/interface/better-typography/SKILL.md) | Sets and reviews how text renders, from the type scale and spacing to font features, wrapping, truncation and punctuation | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`better-colors`](skills/interface/better-colors/SKILL.md) | Builds and checks colour systems: palettes, semantic tokens, format conversion and contrast | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`better-ui`](skills/interface/better-ui/SKILL.md) | Polishes surfaces and icons with exact values for border radius, optical alignment, shadows and icon states | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |

> `better-interface` runs the whole family: it hands each domain to the `better-*` skill that owns it, including `better-motion` under **Motion**, and merges their findings into one report. Install all seven together. For a diff or pull request it points you to `interface-review`, which is not in this library.

### Motion

| Skill | What it does | Source |
|---|---|---|
| [`better-motion`](skills/motion/better-motion/SKILL.md) | Decides what should animate and builds it, with exact values for duration, easing, scale and distance, and recipes for enters, exits, icon swaps, shared layout animation and drag | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| [`apple-design`](skills/motion/apple-design/SKILL.md) | Apple's approach to interface design and fluid, physical motion, for the web: springs, gestures, momentum, interruptible transitions, materials and type | [emilkowalski/skills](https://github.com/emilkowalski/skills), adapted |

### Icons

| Skill | What it does | Source |
|---|---|---|
| [`apple-icon-design`](skills/icons/apple-icon-design/SKILL.md) | Designs, recreates and varies Apple-style app icons in Figma (mascots, glass marks, palette and build variants), checks them at small sizes, and hands them to Icon Composer | |

### Workflow

| Skill | What it does | Source |
|---|---|---|
| [`review-session`](skills/workflow/review-session/SKILL.md) | Looks back at how a piece of work went, finds redundant steps, rework and owner friction, and recommends fixes; it changes nothing on its own | |

## Documentation

- **Start here**: [`README.md`](README.md) · [`AGENTS.md`](AGENTS.md)
- **Skills**: [`better-interface`](skills/interface/better-interface/SKILL.md) · [`better-accessibility`](skills/interface/better-accessibility/SKILL.md) · [`better-layout`](skills/interface/better-layout/SKILL.md) · [`better-writing`](skills/interface/better-writing/SKILL.md) · [`better-typography`](skills/interface/better-typography/SKILL.md) · [`better-colors`](skills/interface/better-colors/SKILL.md) · [`better-ui`](skills/interface/better-ui/SKILL.md) · [`better-motion`](skills/motion/better-motion/SKILL.md) · [`apple-design`](skills/motion/apple-design/SKILL.md) · [`apple-icon-design`](skills/icons/apple-icon-design/SKILL.md) · [`review-session`](skills/workflow/review-session/SKILL.md)
- **Format and installer**: [Agent Skills specification](https://agentskills.io/specification) · [`skills` CLI](https://github.com/vercel-labs/skills)

## Customising

Categories are only folders. To add or rename one, move skill folders under `skills/` and update the headings in **Skills at a Glance**. The installer finds a skill up to three folders below `skills/`, so `skills/<category>/<skill>/` always works. Keep each `name` unique across the whole library, because agents see one flat list.

## Contributing

Follow [`AGENTS.md`](AGENTS.md): one folder per skill in the right category, a source line and licence for anything borrowed, and an install check before it lands.

## License

The skills written here are [MIT](LICENSE) — Copyright © 2026 Dicky. A borrowed skill keeps its author's licence, in `LICENSE.txt` inside its folder.

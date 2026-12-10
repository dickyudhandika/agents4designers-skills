<div align="center">
  <!-- TODO: hero image pending. Drop it at assets/readme-hero.png and replace this comment with:
  <img src="assets/readme-hero.png" alt="agents4designers-skills — design skills for coding agents." />
  -->

  <h1>agents4designers-skills</h1>

  <h3>Design skills for coding agents, picked by a designer</h3>

  <p>Works in Claude Code, Codex, Cursor, Hermes and pi.</p>

  <p>
    <a href="https://github.com/dickyudhandika/agents4designers-skills/stargazers"><img src="https://img.shields.io/github/stars/dickyudhandika/agents4designers-skills" alt="GitHub stars" /></a>
    <a href="https://github.com/dickyudhandika/agents4designers-skills/commits/main"><img src="https://img.shields.io/github/last-commit/dickyudhandika/agents4designers-skills" alt="Last commit" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/dickyudhandika/agents4designers-skills" alt="License" /></a>
  </p>

  <p>
    <a href="#skills">📚 Skills</a>
    &nbsp;·&nbsp;
    <a href="#install">🚀 Install</a>
    &nbsp;·&nbsp;
    <a href="#contribute">🧩 Contribute</a>
  </p>
</div>

---

## Skills

| Category | Skill | What it does | Source |
|---|---|---|---|
| **Interface** | [`better-interface`](skills/interface/better-interface/SKILL.md) | One ranked review across accessibility, layout, writing, type, colour, UI and motion | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`better-accessibility`](skills/interface/better-accessibility/SKILL.md) | Keyboard, focus, ARIA, forms, screen readers and zoom, against WCAG 2.2 | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`better-layout`](skills/interface/better-layout/SKILL.md) | Grouping, alignment, reading order and responsive structure | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`better-writing`](skills/interface/better-writing/SKILL.md) | Interface copy: labels, errors, empty states and confirmations | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`better-typography`](skills/interface/better-typography/SKILL.md) | Type scale, spacing, font features, wrapping and truncation | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`better-colors`](skills/interface/better-colors/SKILL.md) | Palettes, semantic tokens, format conversion and contrast | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`better-ui`](skills/interface/better-ui/SKILL.md) | Radius, optical alignment, shadows and icon states | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| **Motion** | [`better-motion`](skills/motion/better-motion/SKILL.md) | What to animate, with exact durations, easing and recipes | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) |
| | [`apple-design`](skills/motion/apple-design/SKILL.md) | Apple-style fluid motion for the web: springs, gestures, momentum and materials | [emilkowalski/skills](https://github.com/emilkowalski/skills), adapted |
| **Icons** | [`apple-icon-design`](skills/icons/apple-icon-design/SKILL.md) | Apple-style app icons in Figma: mascots, glass marks, variants and Icon Composer handoff | Original |
| **Workflow** | [`review-session`](skills/workflow/review-session/SKILL.md) | A retro on how the work went, with suggested fixes; it changes nothing on its own | Original |

`better-interface` runs the other `better-*` skills, so install them together. Borrowed skills keep their author's licence as `LICENSE.txt`, and [`AGENTS.md`](AGENTS.md#borrowed-skills) lists any change made here.

## Install

Paste this into your agent:

```text
Install every skill from github.com/dickyudhandika/agents4designers-skills for all my projects.
Run: npx skills add dickyudhandika/agents4designers-skills --skill '*' -a <agent> -g -y
where <agent> is the id for you: claude-code, codex, cursor, hermes-agent or pi.
If npx is not available, clone the repo and copy each folder in skills/<category>/ into your
skills folder: Claude Code ~/.claude/skills, Codex and pi ~/.agents/skills,
Cursor ~/.cursor/skills, Hermes ~/.hermes/skills.
Then list the skills you can use now.
```

To install only some, name them in the prompt. To update, ask your agent to run `npx skills update`.

## Contribute

Paste this into your agent, with your skill filled in:

```text
Add a skill to github.com/dickyudhandika/agents4designers-skills.
The skill: <its name and folder, or a link to the repo it comes from>.
Fork and clone the repo, read AGENTS.md, and follow it:
put the skill in skills/<category>/<skill-name>/ and add its row to the README skills table.
If it comes from someone else's repo, copy it unchanged, add their licence as LICENSE.txt,
and record it in the Borrowed skills table in AGENTS.md.
Run the checks in AGENTS.md, then open a pull request that says what the skill does
and where it came from.
```

## License

[MIT](LICENSE) for the skills written here — Copyright © 2026 Dicky. Borrowed skills keep their author's licence.

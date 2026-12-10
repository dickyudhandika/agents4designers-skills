---
name: review-session
description: "Look back at how a piece of work or a working session actually went, find the redundant steps, rework and owner friction, and share what could be improved as bullet points, each with a recommended suggestion. Reads the task file, git history and agent transcripts. It only reports and recommends: it changes nothing, and the user alone decides what, if anything, to apply. Use when the user says 'review the session', 'retro', 'what can we improve', 'why did this take so long', 'too many tasks', 'redundant workflow', 'make the flow more effective', or after a piece, feature or milestone ships and before the next one starts. Works in any repo and with any agent. This is a workflow retro, not a code review."
---

# review-session

A look back at a workflow. It answers one question for the person who owns the work: **what could change before the next piece, so the same work isn't done twice?**

**This skill advises; it never decides.** It shares what it found as bullet points, each with a recommended suggestion, and the final user decides which to take, change, or ignore. Finding nothing worth changing is a good result: say so plainly. It never edits a doc, script, task file or skill, and never adds a task, on its own.

The owner may not be an engineer. They feel the cost as waiting, as re-deciding, and as chores they dislike. Count the cost in their terms: tasks, renders or builds, review rounds, owner messages, hours. Every finding needs evidence from the record. A finding without evidence is an opinion, and it costs the owner a decision they didn't need to make.

This skill is global and works on any workflow: shipping a piece of content, a feature, a release, a research task or a plain working session. It carries no rules of any one project.

## 0. Check for project notes

Look for how this project wants its workflow reviewed: a "Retro" or "Workflow review" section in `AGENTS.md`, `CLAUDE.md` or `CONTRIBUTING.md`. If there is one, follow it (task file name, ID format, where to log a chosen change). If not, use the defaults below and don't mention it.

| Thing | Default |
|---|---|
| Work queue | the first file that exists of `TASKS.md`, `TODO.md`, `docs/tasks.md`; otherwise git history and transcripts only |
| Saved report | none. The report lives in the chat. Save it only when the user asks, to the path they name |
| Applying changes | only what the user picks; doc-only changes applied then, code or build changes become task rows or issues, never done inside the review |

Project notes win over this table wherever they differ, except for "Keep the report honest" and the rule that the user alone decides.

## 1. Scope

Default scope: **the piece, feature, release or session that finished most recently**, from its first task or decision to its end. If the user names one, a date range or "this session", use that. Say the scope in one line before you start. Don't ask the user to confirm it.

## 2. Pull the facts (script first, reading second)

```bash
python3 <skill-folder>/scripts/session_facts.py [--slug <name>] [--ids ABC1,DEF3-7] [--since YYYY-MM-DD] [--until YYYY-MM-DD]
```

`<skill-folder>` is the folder this `SKILL.md` is in. Run it from the project root. It prints, from whichever of these exist:

- **Work queue** (`--tasks`, auto-detected): task IDs by prefix, the order they first appear, log-line length, file size, review rounds, gate reruns, delegations per model, and the owner's quotes.
- **Git:** commits in range, files touched most, authors, and what is still untracked or modified.
- **Transcripts:** Claude Code session files for this project (`~/.claude*/projects/<project>/*.jsonl`): per session the span, owner messages, compactions, stopped children and every child started with its model. For another agent's transcripts, pass the folder with `--transcripts` only if they use the same JSONL shape; otherwise review from the queue and git.

Useful flags: `--id-prefixes SCENE,PIPELINE` for a project whose IDs the generic pattern misreads, `--owner-tag OWNER` for the prefix that marks the human's rows, `--no-transcripts`, `--no-git`.

A slug misses rows that never name it. Add those with `--ids`, after reading the line where the rows were added. That line is also your **plan**: the rows that existed before any work started.

Then read, in this order, only as far as you need:

1. The log lines the script selected (`grep -n "<ID>"` in the queue file).
2. An earlier report, if the user saved one or the log has workflow-change lines, and the suggestions they took from it. Did they hold? One that didn't hold is worth reporting first.
3. Ideas, issues or notes captured from the owner's complaints during the piece.
4. `git log --oneline` for the piece's commits, and `git status --short` for what was left behind.
5. The workflow docs a finding touches (`AGENTS.md`, a README, a review doc, the skill involved).

## 3. Find the waste

Read [`references/waste-patterns.md`](references/waste-patterns.md). It names eight patterns, with how to spot each one in the record and the usual fix. Go through the piece once per pattern. Report only what the record supports; most pieces show a few, some show none. Do not pad the list to reach a number.

For each finding, work out:

- **What happened:** one or two sentences, with the IDs, commits or quotes.
- **Cost:** in countable units (rows added, builds, review rounds, delegates, owner messages, compactions, hours from the timestamps).
- **Root cause:** the step where a decision was missing or made too late. Stop at the first cause you can fix in a doc or a script. "The model made a mistake" is never the root cause; ask what let the mistake through.
- **Recommendation:** the smallest change that would remove the cause, and the existing file it belongs in. A suggestion names an edit to something that already exists, not a new file, skill or process. It is a suggestion, not a to-do.

Two tests before a recommendation goes in the report:

- **Does it remove a step, or add one?** Prefer a suggestion that deletes a task, a build, a round or an owner decision. One that adds a check must save more than it costs: say what it saves.
- **Has it been tried?** Search the log for earlier workflow-change lines and read any earlier report. If the same fix was made before and the waste came back, the fix was in the wrong place. Say so, and suggest moving it (for example, from a doc nobody reads at that step into the brief the delegate actually gets).

## 4. Report: bullet points with a recommendation

Reply in the chat with this shape. Plain words; short bullets. Don't write a file unless the user asks for one (see step 5).

```markdown
**Scope:** <first task or decision> → <ship task>, <dates>

**In one line:** <what cost the most, or "nothing stood out">

**Numbers** (only the ones that moved, against the previous piece when known)
- <tasks planned → actual, rows added after the plan, builds, review rounds, owner decisions after the pick, sessions/compactions>

**Did last time's suggestions hold?** (skip if there was no earlier report)
- <suggestion>: held / didn't hold — <evidence>

**What could improve**
- **<Pattern>: <short title>** — <what happened, with the evidence; the cost>
  - *Recommend:* <the smallest change, and the existing file it goes in>
  - *Saves:* <what it removes>
- ...

**Worth keeping as is**
- <something that worked and should not be "optimised" away>

**Left alone on purpose**
- <something you saw and don't recommend fixing, and why>
```

Order the improvements by what they save, biggest first. Mark the one you'd pick if the user can only take one.

## 5. Leave the decision to the user

End by asking once: "Which of these do you want? Any, all or none is fine." Then stop. Do not apply, schedule, log or create tasks for any bullet before they answer.

After they answer, do only what they chose, and only in the way they chose.

**Implement into what already exists.** When the user agrees to a suggestion, put the change into the existing file that already owns that step: the doc, skill, template, checklist, brief or script the workflow already reads at that point. Find it first (search the repo for where the step is described or run) and edit it in place. Don't create a new file, folder, skill, doc, template, script, report or tracking list to hold a suggestion, and don't add a second place that says the same thing. If a rule already exists in one place, change that place, or move the rule to where the agent actually sees it at that step; don't copy it. If no existing file owns the step, say so and ask where it should go before creating anything.

- **A doc, skill or template change:** edit the existing file in place, and log it where the project already keeps its workflow log, if it has one (`YYYY-MM-DD WORKFLOW: <change> (workflow review; user: "<words>")`). Don't start a log.
- **A script, kit or build change:** edit the existing script. Use the project's own task row or issue for it if its workflow requires a task for code changes; don't build it inside the review, and don't write a new script.
- **A complaint that isn't settled:** capture it where the project already captures ideas.
- **"Save this":** write the report to the path they name (ask once if they didn't). Nothing else is created with it.
- **"None" or no answer:** do nothing. Declined suggestions are not a failure; note them under "Left alone" if the report was saved.

After implementing, tell the user in one line per change which existing file you edited.

## Keep the report honest

- Count from the record, not from memory. If the transcript and the log disagree, the log wins for what was decided, and the transcript wins for what happened and when.
- Name the step, never a person or a model as the problem. The owner changing their mind is information: the suggestion is to ask earlier, not to ask less.
- Count work that went well, too, if it should be kept on purpose (a check that caught a real error before it shipped is working; say so, and don't "optimize" it away).
- Keep it short. A few suggestions that each remove a step beat fifteen observations. Recommend no more than the record supports.
- Never pressure. No "you should", no deadline, no repeat ask. The user may take none.
- Never put secrets, tokens or private message text from transcripts in the report; quote only what the finding needs.

#!/usr/bin/env python3
"""Pull the facts a workflow review needs, so the review argues from numbers.

Three sources, all read-only, each skipped when it does not exist:
  work queue    a task file (TASKS.md, TODO.md, docs/tasks.md): the rows and the dated log
  git           commits in range, most-touched files, what is left untracked or modified
  transcripts   Claude Code session files (*.jsonl) for this project

Run from the project root.

Usage:
  python3 session_facts.py --slug checkout-redesign
  python3 session_facts.py --ids API12-20,UI3-9
  python3 session_facts.py --since 2026-12-01 --until 2026-12-09
  python3 session_facts.py --slug x --id-prefixes SCENE,PIPELINE --owner-tag OWNER
  python3 session_facts.py --slug x --transcripts ~/.claude/projects/<dir>
  python3 session_facts.py --slug x --no-transcripts --no-git

Log lines look like:  - 2026-12-10 ID72 LANE: text   (a leading "- " or "* ", then a date)
"""
import argparse
import collections
import glob
import json
import os
import re
import subprocess
import sys

TASK_FILES = ("TASKS.md", "TODO.md", "docs/tasks.md", "docs/TASKS.md")
DEFAULT_PREFIX = r"[A-Z]{2,}"
LOG_RE = re.compile(r"^[-*] (\d{4}-\d{2}-\d{2}) (\S+) (.*)$")
ROW_RE = re.compile(r"^[-*] \[[ ~x!]\] ")
ROUND_RE = re.compile(r"\b([A-Za-z]+): (pass|block|approve|approved|changes requested|reject|rejected)\b[^.;]*?\bround (\d+)(?:, (\d+) blocking)?")
QUOTE_RE = re.compile(r"\*?[\"“](.+?)[\"”]\*?")
RUN_RE = re.compile(r"\bon run (\d+)\b|\bran (?:`?[\w:-]+`? )?(once|twice|two times|three times|four times|\d+ times)", re.I)
MODEL_RE = re.compile(r"(ollama-cloud/[\w.:-]+|claude-[\w-]+|gpt-[\w.-]+|gemini-[\w.-]+)")
WORD_COUNT = {"once": 1, "twice": 2, "two times": 2, "three times": 3, "four times": 4}


def id_regex(prefixes):
    pre = "|".join(re.escape(p) for p in prefixes) if prefixes else DEFAULT_PREFIX
    return re.compile(rf"\b({pre})(\d+)\b")


def id_key(tid):
    m = re.fullmatch(r"([A-Za-z]+)(\d+)", tid)
    return (m.group(1), int(m.group(2))) if m else (tid, 0)


def expand_ids(spec):
    ids = set()
    for part in filter(None, (p.strip() for p in spec.split(","))):
        m = re.fullmatch(r"([A-Za-z]+)(\d+)(?:-(\d+))?", part)
        if not m:
            sys.exit(f"bad id: {part}")
        lo = int(m.group(2))
        hi = int(m.group(3) or lo)
        ids.update(f"{m.group(1)}{n}" for n in range(lo, hi + 1))
    return ids


def find_tasks(path):
    if path:
        return path if os.path.isfile(path) else None
    for candidate in TASK_FILES:
        if os.path.isfile(candidate):
            return candidate
    return None


def read_tasks(path):
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    lines = text.splitlines()
    rows = [line for line in lines if ROW_RE.match(line)]
    log = []
    for line in lines:
        m = LOG_RE.match(line)
        if m:
            log.append((m.group(1), m.group(2), m.group(3), line))
    return text, lines, rows, log


def ids_for_slug(slug, rows, log, id_re):
    ids = set()
    for row in rows:
        if slug in row:
            m = re.search(r"\*{0,2}(" + id_re.pattern + r")\*{0,2}", row)
            if m:
                ids.add(m.group(1))
    for _, first, rest, _ in log:
        if slug in rest and id_re.fullmatch(first):
            ids.add(first)
    return ids


def tasks_report(args, id_re):
    path = find_tasks(args.tasks)
    if not path:
        return "## Work queue\n- no task file found (looked for " + ", ".join(TASK_FILES) + "); review from git and transcripts"
    if not (args.slug or args.ids):
        return f"## Work queue\n- {path} found, but no --slug or --ids given; pass one to select its rows"
    text, lines, rows, log = read_tasks(path)
    ids = expand_ids(args.ids) if args.ids else set()
    if args.slug:
        ids |= ids_for_slug(args.slug, rows, log, id_re)
    if not ids:
        return f"## Work queue\n- no task IDs found in {path} for that slug; pass --ids or check --id-prefixes"

    picked = []
    for date, first, rest, raw in log:
        if args.since and date < args.since:
            continue
        if args.until and date > args.until:
            continue
        if first in ids or (args.slug and args.slug in rest and first.isupper()):
            picked.append((date, first, rest, raw))

    out = [f"# Facts: {args.slug or args.ids}", "", f"## Size ({path})"]
    by_prefix = collections.Counter(re.match(r"[A-Za-z]+", i).group(0) for i in ids)
    out.append(f"- Task IDs: {len(ids)} ({', '.join(f'{k} {v}' for k, v in sorted(by_prefix.items()))})")
    out.append(f"- IDs: {', '.join(sorted(ids, key=id_key))}")
    out.append(f"- Log lines for them: {len(picked)}; dates {picked[0][0] if picked else '-'} → {picked[-1][0] if picked else '-'}")
    if picked:
        lens = [len(p[3]) for p in picked]
        out.append(f"- Log line length: mean {sum(lens) // len(lens)} chars, max {max(lens)}")
    out.append(f"- {path}: {len(lines)} lines, {len(text.encode()) // 1024} KB (every session that reads it pays this)")
    out.append("")

    out.append("## Order the IDs first appear in the log")
    seen = []
    for date, first, rest, _ in picked:
        for m in id_re.finditer(first + " " + rest[:200]):
            tid = m.group(0)
            if tid in ids and tid not in [s[1] for s in seen]:
                seen.append((date, tid))
    out.extend(f"- {date} {tid}" for date, tid in seen)
    out.append("")

    out.append("## Review rounds")
    rounds = [(d, f, m.groups()) for d, f, r, _ in picked for m in [ROUND_RE.search(r)] if m]
    if rounds:
        for d, f, (who, verdict, n, k) in rounds:
            out.append(f"- {d} {f}: {who} {verdict}, round {n}" + (f", {k} blocking" if k else ""))
    else:
        out.append("- none logged")
    out.append("")

    out.append("## Gate reruns mentioned")
    reruns = []
    for d, f, r, _ in picked:
        for m in RUN_RE.finditer(r):
            val = m.group(1) or m.group(2)
            n = int(val) if val and val.isdigit() else WORD_COUNT.get((val or "").lower())
            if n and n > 1:
                reruns.append(f"- {d} {f}: {m.group(0)}")
    out.extend(reruns or ["- none mentioned"])
    out.append("")

    out.append("## Delegations named in the log")
    models = collections.Counter()
    for _, _, r, _ in picked:
        if "delegated" in r:
            for m in MODEL_RE.finditer(r):
                models[m.group(1)] += 1
    out.extend([f"- {m}: {c}" for m, c in models.most_common()] or ["- none"])
    out.append("")

    tag = args.owner_tag
    out.append(f"## Owner words (quotes in lines tagged {tag})")
    quotes = []
    for d, f, r, _ in picked:
        if tag in f or tag in r[:40]:
            for q in QUOTE_RE.findall(r):
                quotes.append(f"- {d} {f}: \"{q}\"")
    out.extend(quotes or ["- none"])
    out.append("")
    return "\n".join(out)


def git(*cmd):
    try:
        done = subprocess.run(["git", *cmd], capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        return None
    return done.stdout if done.returncode == 0 else None


def git_report(args):
    out = ["## Git"]
    if git("rev-parse", "--is-inside-work-tree") is None:
        out.append("- not a git repository")
        return "\n".join(out)
    window = []
    if args.since:
        window.append(f"--since={args.since}")
    if args.until:
        window.append(f"--until={args.until} 23:59:59")
    pick = ["--regexp-ignore-case", f"--grep={args.slug}"] if args.slug else []
    log = git("log", *window, *pick, "--date=short", "--pretty=format:%h|%ad|%an|%s")
    commits = [line.split("|", 3) for line in (log or "").splitlines() if line]
    if not commits and args.slug and not args.since:
        out.append(f"- no commit message mentions '{args.slug}'; pass --since to review a date range")
    else:
        authors = collections.Counter(c[2] for c in commits)
        out.append(f"- Commits: {len(commits)}" + (f" ({commits[-1][1]} → {commits[0][1]})" if commits else ""))
        if authors:
            out.append(f"- Authors: {', '.join(f'{a} {n}' for a, n in authors.most_common(5))}")
        out.extend(f"  - {h} {d} {s[:100]}" for h, d, _, s in commits[:40])
        if len(commits) > 40:
            out.append(f"  - … {len(commits) - 40} more")
        names = git("log", *window, *pick, "--name-only", "--pretty=format:")
        touched = collections.Counter(n for n in (names or "").splitlines() if n)
        if touched:
            out.append("- Most-touched files (rework signal):")
            out.extend(f"  - {n}× {p}" for p, n in touched.most_common(8) if n > 1)
    status = git("status", "--short")
    if status is not None:
        entries = [line for line in status.splitlines() if line]
        untracked = sum(1 for line in entries if line.startswith("??"))
        out.append(f"- Working tree now: {len(entries)} entries, {untracked} untracked (leftovers signal)")
    out.append("")
    return "\n".join(out)


def default_transcript_dirs(cwd):
    key = cwd.replace("/", "-").replace(".", "-")
    home = os.path.expanduser("~")
    return [d for d in glob.glob(os.path.join(home, ".claude*", "projects", key)) if os.path.isdir(d)]


def text_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return " ".join(c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text")
    return ""


def transcript_report(args):
    dirs = [os.path.expanduser(args.transcripts)] if args.transcripts else default_transcript_dirs(os.getcwd())
    files = sorted(f for d in dirs for f in glob.glob(os.path.join(d, "*.jsonl")))
    out = ["## Sessions"]
    if not files:
        out.append("- no transcript files found; review from the work queue and git only")
        return "\n".join(out)
    total = collections.Counter()
    sessions = []
    for f in files:
        first = last = None
        tools = collections.Counter()
        owner, notes, compactions, delegates, stops = [], 0, 0, [], 0
        mentions = 0
        with open(f, encoding="utf-8", errors="replace") as fh:
            for line in fh:
                try:
                    d = json.loads(line)
                except ValueError:
                    continue
                ts = d.get("timestamp")
                if not ts:
                    continue
                day = ts[:10]
                if (args.since and day < args.since) or (args.until and day > args.until):
                    continue
                first = first or ts
                last = ts
                msg = d.get("message") or {}
                content = msg.get("content")
                if args.slug and args.slug in line:
                    mentions += 1
                if d.get("type") == "assistant" and isinstance(content, list):
                    for c in content:
                        if c.get("type") != "tool_use":
                            continue
                        name = c.get("name", "")
                        tools[name] += 1
                        inp = c.get("input") or {}
                        if name.endswith("delegate_task"):
                            tgt = inp.get("target") or {}
                            delegates.append((ts[11:16], tgt.get("model", "?"), (inp.get("title") or "")[:80]))
                        elif name in ("Agent", "Task"):
                            delegates.append((ts[11:16], inp.get("model") or "inherit", (inp.get("description") or "")[:80]))
                        elif name in ("TaskStop", "mcp__t3-code__task_cancel"):
                            stops += 1
                if d.get("type") == "user" and not d.get("isMeta"):
                    t = text_of(content).strip()
                    if not t or t.startswith("<"):
                        continue
                    if t.startswith("This session is being continued"):
                        compactions += 1
                    elif t.startswith("Delegated task") or t.startswith("Context handoff"):
                        notes += 1
                    else:
                        owner.append((ts[:16].replace("T", " "), re.sub(r"\s+", " ", t)[:200]))
        if not first or (args.slug and mentions == 0):
            continue
        total.update(tools)
        sessions.append((os.path.basename(f), first, last, tools, owner, notes, compactions, delegates, stops))
    if not sessions:
        out.append("- no session in range" + (" mentions the slug" if args.slug else ""))
        return "\n".join(out)
    for name, first, last, tools, owner, notes, compactions, delegates, stops in sessions:
        child = owner and owner[0][1].startswith("[T3 Code: the agent")
        out.append(f"### {name}" + (" (child session started by another agent)" if child else ""))
        out.append(f"- Span: {first[:16]} → {last[:16]} (UTC)")
        out.append(f"- Owner messages: {len(owner)}; delegate notifications: {notes}; compactions: {compactions}; stopped children: {stops}")
        out.append(f"- Tool calls: {sum(tools.values())} — {', '.join(f'{k} {v}' for k, v in tools.most_common(8))}")
        if delegates:
            out.append("- Children started:")
            out.extend(f"  - {t} {m} | {title}" for t, m, title in delegates)
        if owner:
            out.append("- Owner said:")
            out.extend(f"  - {t} {msg}" for t, msg in owner)
        out.append("")
    out.append(f"All sessions: {len(sessions)}, tool calls {sum(total.values())}")
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", help="name of the piece, feature or milestone; matched in the task file, commit messages and transcripts")
    ap.add_argument("--ids", help="task IDs, e.g. API12-20,UI3-9")
    ap.add_argument("--tasks", help="task file; default: first of " + ", ".join(TASK_FILES))
    ap.add_argument("--id-prefixes", help="comma list of ID prefixes, e.g. SCENE,PIPELINE; default: any run of 2+ capitals")
    ap.add_argument("--owner-tag", default="OWNER", help="tag marking the human's rows and lines (default OWNER)")
    ap.add_argument("--since", help="YYYY-MM-DD")
    ap.add_argument("--until", help="YYYY-MM-DD")
    ap.add_argument("--transcripts", help="folder of *.jsonl; default: this project's folders under ~/.claude*/projects")
    ap.add_argument("--no-transcripts", action="store_true")
    ap.add_argument("--no-git", action="store_true")
    args = ap.parse_args()
    if not (args.slug or args.ids or args.since):
        ap.error("pass --slug, --ids or --since")
    prefixes = [p.strip() for p in args.id_prefixes.split(",")] if args.id_prefixes else None
    print(tasks_report(args, id_regex(prefixes)))
    if not args.no_git:
        print(git_report(args))
    if not args.no_transcripts:
        print(transcript_report(args))


if __name__ == "__main__":
    main()

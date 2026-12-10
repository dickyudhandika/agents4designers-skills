# Waste patterns

Eight ways work gets done twice. Each has a signal you can find in the record and the fix that usually works. Look for the signal in the project's own words: its task file, its log, its commits and its transcripts. A project's earlier retros show what each pattern looked like there.

## 1. Late decision

**What it is:** the owner decides something after work that depended on it is already built, so that work is redone.

**Signal:** rows added after the plan, right after an owner-tagged line. Owner quotes at the pick or at approval that change the language, add a scene or feature, change the length or scope, or change the framing.

**Usual fix:** move the question to the earliest step where it can be answered, and give it a default so it costs the owner nothing when the default is right. If one question keeps arriving late, put it in the kickoff itself.

## 2. Rework loop

**What it is:** the same file is fixed, checked, and fixed again, and each round is a fresh delegate or a fresh review.

**Signal:** several `block` or `changes requested` rounds on one task, several copy or fix delegates on one task, and the same gate or check run three times or more.

**Usual fix:** find the input the writer was missing (a table of allowed numbers and wording, a style rule, a fixture). Give it to the writer, and make the writer's self-check compare against it, so the error never reaches review. Send all of a round's fixes in one delegate, not one per finding.

## 3. Owner chore

**What it is:** the workflow makes the owner do something a default or a tool could do, or something they've said they hate.

**Signal:** an owner quote that complains about a step. Codes, IDs or tables the owner has to type. A guess logged after their answer ("read it as option 4").

**Usual fix:** ship a default and let the owner react in words to the real thing. Ask for one choice per message, never one per row.

## 4. Double copy

**What it is:** the same artifact lives in two places, so every change is made, checked and committed twice, sometimes by two people or agents.

**Signal:** "copied live", "copy the change over", a check on a scratch copy followed by a rebuild of the live copy for the same change, and files described as "now identical".

**Usual fix:** keep one source. Either the live build loads the chosen variant's files, or ownership moves to the live copy at integration and the scratch copy is frozen.

## 5. Interrupted check

**What it is:** a review or gate runs on something that's still changing, so its result is thrown away.

**Signal:** a stopped or cancelled reviewer, "stopped before it returned a verdict", or an owner change that arrives while a review is running.

**Usual fix:** the owner approves everything that ships in one message, and the review starts only after that.

## 6. Context tax

**What it is:** every session pays to read files that are mostly history, which leads to compactions and lost detail.

**Signal:** the size of the work-queue file from the script, the number of compactions per session, and log lines that run to hundreds of characters.

**Usual fix:** archive done rows and old log lines at each milestone. Keep log lines to one sentence; the detail belongs in the piece doc or the commit.

## 7. Leftovers

**What it is:** work that is finished but never saved or cleaned up, which the next session has to rediscover.

**Signal:** `git status` shows untracked scratch from pieces that already shipped, logs or records that a doc links to are gitignored, and a reviewer flags "older problems".

**Usual fix:** give one task the close-out: commit the chosen variant's scratch and its check record, and delete or archive the variants that weren't chosen. Make it a line in the ship task's done criteria.

## 8. Rule drift

**What it is:** a rule exists but isn't in front of the agent at the moment it matters, so the same correction comes back.

**Signal:** the owner says "so next time not drift", or an earlier workflow-change line or earlier report fixed the same thing. A rule that lives in one doc while the delegate gets a brief that doesn't mention it.

**Usual fix:** put the rule where the agent is at that step: in the skill the delegate loads, or in the brief template. A line in a doc it doesn't read doesn't count.

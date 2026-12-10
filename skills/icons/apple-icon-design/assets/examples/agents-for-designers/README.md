# Worked example: Agents for Designers app icon (abstract mark → glass → Icon Composer)

A complete project from a brand brief to an Icon Composer handoff, built with this skill. Use it as a model when the brief is a brand and not a mascot.

![board](previews/board-all-rows.png)

## How it went (and what each step taught)
| Step | What happened | Lesson (now in the references) |
|---|---|---|
| 1. Brief → directions | Read the brand doc and measured the 7 reference icons (rim ~24 px, frosted tube ~90 px). Proposed 4 directions: A "a" handoff loop, B prompt bubble + cursor, C two-readers woven ring, D quiet paper plane. | Concept + form + material + background, one recommended (`glass-and-abstract-marks.md` §0). |
| 2. Build A–D | `outlineStroke()` misplaced geometry and dropped caps → replaced with `tube()`. Tilted plane looked like the iOS location arrow → stood it upright. | Don't use `outlineStroke`; avoid echoing system glyphs. |
| 3. C colours | colorhunt palettes for Black / Flat / Fun. The flat weave needed real cut gaps with G = 2·A0 − W. | `waveRing`, `crossWedges`, gap rule (§3). |
| 4. B&W | Chrome, Flat, Line, Inverse. The silver strand vanished on white → dropped to mid-grey. | Separate by value for Inverse and Tinted (§6). |
| 5. Glass | Translucent strands looked wrong until both strands were split over/under and the under pieces dimmed. Clones landed in page coordinates → `dup()`. | `overUnder`, `dup` (§3–4, gotchas). |
| 6. Polish | Specular streak wobbled (side chosen per point) → constant side. Backdrop blobs were "super contrast" → full-frame radial lights + vignette, measured with png-sample. | `edgeStreak`, `studioBackdrop` (§4–5). |
| 7. Apple template | Flat layers (correct per Apple) confused the user: "I don't see glass". Added a baked glass copy beside it + labels + square master. | Always deliver flat + baked (`icon-composer.md`). |

## Files
- `a4d.js`: project helpers (section, icon frame with measured rim, labels). Run with `EXTRA="a4d.js …" scripts/run.sh X.js`.
- `A.js`, `B.js`, `C.js`, `D.js`: the four directions.
- `Cvar.js`: woven ring from a theme (colour, flat and B&W themes).
- `Glass.js`: the glass weave (themes darkClear, darkFrost, lightClear, lightFrost).
- `Template.js`: fills Apple's template with flat layers.
- `GlassTpl.js`: the baked copy of the template.

The node IDs inside are from the original file. Change them for a new file. The generic parts of this code now live in `scripts/lib/shapes.js` and `scripts/lib/glass.js`.

| Final (Dark Clear) | Flat template | Baked glass template |
|---|---|---|
| ![](previews/final-dark-clear.png) | ![](previews/template-flat.png) | ![](previews/template-glass.png) |

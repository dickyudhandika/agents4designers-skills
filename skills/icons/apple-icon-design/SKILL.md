---
name: apple-icon-design
description: Design, recreate and iterate Apple-style app icons (iOS, iPadOS, macOS) in Figma through the Plugin API, with figma-console-mcp or the official Figma MCP. Covers rebuilding an icon from a reference image, colour and build variants (Beta, Release, Dev, dark, tinted, palettes from colorhunt or hex), mascot icons from editable vectors, abstract brand marks in glass, pearl, satin or chrome, families of variations, polish (mouths clipped to the silhouette, gloss, soft shadows), and handoff to Icon Composer through Apple's App Icon Template. Use whenever the user wants to make, redraw, recolour, vary or polish an app icon or mascot icon in Figma, says "make 3 variations", "explore new colors", "smooth the mouth", "recreate this icon", "make a Beta version", "make it more glass" or "put it in the App Icon Template", or shares a Figma node link plus an icon reference, even without saying "Apple". Not for web or app UI motion, gestures or layout; use apple-design for those.
---

# Apple icon design in Figma

This skill turns icon requests into editable Figma vectors on a 1024×1024 canvas. The look is the Apple app icon look: one bold subject, soft gradients and lighting, and a continuous-corner squircle. You draw with the Plugin API, export PNGs, look at them, and fix them before you report back.

The people asking are usually designers. They judge by eye and reject approximations, so **measure the reference; never guess at it**. Show them the result, not a description of it.

## 0. Connect to Figma

Pick the first route that works:

1. **figma-console-mcp tools are registered:** call `figma_execute` directly. The tool name may look like `mcp__figma-console__figma_execute`.
2. **figma-console-mcp is installed locally but not registered:** this is common when the project's MCP config targets another client. Drive it over stdio with the bundled scripts:
   - `scripts/run.sh build.js [timeout_ms]` prepends the helper library, runs the script, and prints its `return` value.
   - `scripts/export.sh <nodeId> <width> out.png` saves a PNG.
   - `node scripts/figma-call.mjs calls.json` is the raw client, for any tool, such as `figma_get_status`.
   - Run these from the project folder that holds `node_modules/.bin/figma-console-mcp`, or set `FIGMA_CONSOLE_ROOT`. If you don't know where it is installed, find it with `find ~ -maxdepth 4 -path '*node_modules/.bin/figma-console-mcp'` (often a `figma-mcp-console` project folder).
   - Results longer than about 12,000 characters are saved to a `result_*.json` file, and a base64 PNG result is saved as a `.png`. The printed line is then a short JSON summary with `savedTo` and `png`. Still prefer returning node IDs or short JSON.
   - The token comes from `$FIGMA_ACCESS_TOKEN` or `~/.secrets/figma-token`. Never print it.
3. **Only the official Figma MCP (`use_figma`):** load the `figma-use` skill first. Then paste the contents of `scripts/lib/*.js` above your code. The library is plain Plugin API code, so it runs there too.

If the bridge reports `connected: false`, ask the user to open the file in Figma Desktop and run the Desktop Bridge plugin.

Figma links look like `.../design/<fileKey>/...?node-id=1560-2328`. The node ID is `1560:2328`; `nid()` converts it.

## 1. Read before you draw

- **Inspect the existing nodes:** `figma_execute` returns JSON. Walk the target's children (name, type, x, y, size, fills, effects) and capture a screenshot or export before changing anything. Note the layer naming so your additions match it.
- **Recreating from a reference image:**
  - Trace it. Sample pixel colours at the light, mid and shadow areas of each region to get the gradient stops and direction.
  - Measure the silhouette's key points: the extremes, where the curvature changes, and the eye and mouth positions.
  - Build to those numbers, export, then compare side by side at the same size. Repeat until the shapes and colours match.
  - Eyeballing a recreation is what gets work rejected.
- **Measure with `node scripts/png-sample.mjs ref.png x,y …`** (or `--row` and `--col` profiles). It needs no PIL. Use it on references (rim width, tube cross-section, gradient stops) and on your own exports when the user says something like "too contrasty".
- **A brand brief and no subject yet:** propose 3–4 directions first, each as concept + form + material + background, with one recommended. Ask only the questions that change the build. See `references/glass-and-abstract-marks.md` §0.
- **New characters:** check the user's existing icons for the scale, gradient direction and level of detail you need to match.

## 2. Build the icon

The library in `scripts/lib/` holds everything that was hard to get right. Read the top of each file before first use.

| File | What it gives you |
|---|---|
| `core.js` | `vec` (an SVG path in frame pixels becomes a vector), `shape` (union + flatten primitives into one editable silhouette), `radAbs` and `linAbs` (gradients placed in absolute coordinates; they do the inverse-transform maths), `setPath`, `clipTo`, `restop` and `tint` (recolour while keeping the transform) |
| `character.js` | `THEMES` (bubblegum, shore), `iconFrame` (1024 frame, radius 229, 60% smoothing, base gradient plus two corner glows, and the **lit rim measured from real icons**: `rimEffects` adapts to dark, saturated or light backgrounds; turn it off with `{ rim: false }`), `addBadge` ("BETA"/"DEV" pill), `buildCharacter` (a mascot built from a spec) |
| `shapes.js` | `tube` and `tubePrims` (round-capped strokes built as real geometry; don't use `outlineStroke`), `samplePath`, `closedCurve`, `waveRing` and `crossWedges` (woven rings), `fatStar`, `poly`, `rot`, `dup` (a safe clone), `moveTo` |
| `family.js` | `ensureSection`, `buildFamilyRow` (titled row of variants with labels; re-running replaces that row) |
| `checks.js` | `buildCheckSheet(ids)`: one row per icon at 1024, 120 and 58 px on light and dark wallpaper, plus a Tinted (grayscale) preview. Run it through `scripts/check-sheet.sh` |
| `glass.js` | `glassPaint` (translucent fill, edge stroke, background blur), `overUnder` (over/under split for translucent weaves), `edgeStreak` (smooth specular on one constant side), `studioBackdrop` and `DARK_STUDIO` (light, not blobs), `findIconTemplate`, `templateParts`, `bakeIntoTemplate`, `exportTemplateClean` |

**Layer order inside an icon frame** (bottom to top):
1. Background gradient and glows.
2. Ground shadow.
3. Far limbs, darkened.
4. Body silhouette.
5. Spots and markings, clipped to the body.
6. Frills, crests and wings.
7. Head.
8. Horns.
9. Gloss and blush.
10. Mouth, clipped to the head.
11. Eye with its highlight.
12. Props.
13. Badge.

Keep each part an editable, named vector inside a group named after the character, because designers will keep editing it.

**Things that make it look designed rather than generated:**
- **One silhouette, one gradient.** Union the body parts with `shape`, then light the result with a single radial gradient from the upper right. Separate gradients on each limb look like a paper cut-out.
- **Mouths should follow the body.** Draw the smile so it overshoots past the snout edge, then clip it to the head silhouette (`clipTo`). The mouth then exits cleanly through the outline instead of stopping short like a sticker.
- **Teeth sit inside the mouth clip,** seated on the lip curve. If a tooth pokes above the lip, move it, don't shrink it.
- **Shadows are tinted with the background colour,** not black: a teal drop shadow on teal, a warm one on cream. Add a faint white inner shadow on top for a soft, toy-like rim.
- **Small highlights carry the life:** an eye highlight, a blurred gloss ellipse on the head, a blurred blush.

For Apple's canvas rules (squircle, safe area, dark and tinted modes, Liquid Glass layers, small sizes), read `references/apple-icon-specs.md`.

**Abstract marks and materials** (a monoline letter, a woven ring or a ribbon, in frosted glass, pearl, satin or chrome) follow `references/glass-and-abstract-marks.md`. In short:
- **Measure the reference rim and material.**
- **Build strokes with `tube`,** not `outlineStroke`.
- **Translucent weaves:** split both strands with `overUnder` and dim the under pieces.
- **Specular streaks** ride one constant side of the tube.
- **Backdrops** are full-frame radial lights with long falloff and a vignette, never blurred blobs.

`assets/examples/agents-for-designers/` holds the complete worked project (directions → colours → B&W → glass → template).

## 3. Variants

- **Colour or palette variants:** clone the frame and recolour it with `restop` and `tint`, or add a theme object and rebuild. To turn 3–5 hex colours into a full body gradient without muddy midpoints, follow `references/palettes.md`. When the user asks to "explore" colours, make 3 clearly different directions and label each with its mood. When they point at colorhunt, fetch real palettes. The feed endpoint and the mood sets that worked are in `glass-and-abstract-marks.md` §6. Cite each palette in the row subtitle.
- **Build-channel variants** (Beta, Release, Dev): use the same art. The badge marks the build; Release has no badge.
- **Pose or character families:** follow `references/character-families.md`. It covers the spec format, the close-up / chibi / happy variant set, and how to keep similar characters apart. `assets/dino-specs.js` holds 9 worked character specs (dinosaurs) to copy from.

Place every new icon beside the original, never over it. Use a Section with a title per row and a label under each icon (Inter Medium 44). Re-runs should replace their own tagged nodes, not stack duplicates.

## 4. Verify, then report

1. **Export:** use `export.sh <node> 1024` for each new icon. For a large section, export the whole section at about 1600–2000 px width; `figma_capture_screenshot` tends to time out on big sections, and it needs scale ≥ 0.5.
2. **Open and look at every export.** Check that:
   - the silhouette reads clearly;
   - nothing is clipped by the squircle corners;
   - the mouth and teeth sit right;
   - no gradient band looks muddy;
   - the signature feature is obvious.
3. **Run the check sheet:** `scripts/check-sheet.sh "<id> <id> …" checks.png` builds, exports at 1× and deletes a sheet with each icon at 1024, 120 and 58 px on light and dark wallpaper, plus Tinted (grayscale). Read it and check that:
   - it still reads at 120 and 58 (thin spikes, wings and fingers vanish first, so make them bolder than feels natural at 1024);
   - the edge holds on both wallpapers;
   - in Tinted the subject separates from the background by value. Same-value colours, such as pastel strands on pink, go flat.
4. **Zoom where the user points.** Export at 2048 and crop the area. Notches, wobbly streaks and seams only show at 2×. When the user says "too contrasty" or "too dull", sample the pixels before and after and say what changed.
5. **If a render looks wrong, list the layer tree** (name, type, x, y, size) before touching any paint. Misplaced or leftover nodes were the usual cause.
6. **Fix what you see,** re-export, then report.

The report should include:
- the final export as an embedded image;
- what each variant is, in a short list or table;
- the design fixes you made after looking;
- the node IDs or section name, so they can find the work.

## 5. Hand off to Icon Composer (Apple's App Icon Template)

When the user wants the icon "in the App Icon Template" or "per Apple's guideline", read `references/icon-composer.md` first. The key point to say up front:
- **Icon Composer adds the Liquid Glass**, so Apple wants **flat** layers. A flat template therefore looks nothing like the approved glass design inside Figma.
- **Always deliver both, labelled side by side on the canvas:**
  1. **Flat — Icon Composer source:** solid layers; export as SVG.
  2. **Glass — baked (what you see):** a copy of the template with the approved artwork split into the same layers (`bakeIntoTemplate`); export as PNG, and turn Liquid Glass off or down for those layers in Icon Composer.
  3. **A square, full-bleed 1024 App Store master PNG.**
- **Mapping:** layer 1 is the back. Put the depth correctly: under pieces low, over pieces high, the focal element on top. The BG frame is preview only.

## Gotchas

These cost time before; `references/plugin-api-gotchas.md` explains each one.

- Use `figma.getNodeByIdAsync`. The sync `getNodeById` throws in dynamic-page files.
- `createNodeFromSvg` with a 1024 viewBox means path coordinates equal frame coordinates. Keep that convention.
- Grouping can shift a mask clone; `clipTo` re-aligns it using `absoluteBoundingBox`.
- Linear gradients on non-square nodes skew unless the perpendicular axis is aspect-corrected, which `linAbs` already does.
- Run long builds with `timeout` 90000–120000 ms and keep each call to about one row of icons.
- Wrap shell image tools such as `sips` in `timeout`; they hang on a missing file. To zoom for a 2× check: `sips -c H W --cropOffset Y X`.
- `node.outlineStroke()` misplaces its result and drops caps, so use `tube()`. `node.clone()` can land in page coordinates, so use `dup(node, parent)`, or boolean cuts silently miss.
- `flatten()` of a subtract can fail; keep the live boolean node. Remove any intact copy you made only for cutting.
- Only grow sections (`Math.max(sec.height, needed)`). Resetting the height on each build cuts the background off behind later rows.
- Project scripts must not redeclare library helpers (`poly`, `dup`, `fatStar` and so on), because `run.sh` prepends all of `scripts/lib/`.

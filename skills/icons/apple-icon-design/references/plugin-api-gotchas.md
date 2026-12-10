# Figma Plugin API gotchas (learned the hard way)

## Node access
- **Look nodes up with `await figma.getNodeByIdAsync(id)`.** Files with dynamic page loading reject `figma.getNodeById`. Alternatively, walk `page.children` or use `findOne` from a known parent.
- **Convert node IDs from URLs.** `node-id=1560-2328` becomes `1560:2328`.
- **Use `figma_execute` code freely.** It may use top-level `await` and must `return` a JSON-serialisable value. Return IDs, not nodes.

## Geometry
- **Coordinates:** with `figma.createNodeFromSvg('<svg width="1024" height="1024" viewBox="0 0 1024 1024">…')`, the child vector's `x`/`y` inside the temporary SVG frame equal the path's bounding-box origin. Re-parent the vector into the icon frame and restore `x`/`y`, and the path coordinates become frame coordinates. `vec()` does this.
- **Unions:** `figma.union(nodes, parent)` followed by `figma.flatten([u], parent)` gives a single editable vector, so the gradient spans the whole silhouette.
- **Editing a path in place:** assign the new `vectorPaths`, then shift `x`/`y` so its absolute position matches (`setPath`). Setting `vectorPaths` alone moves the shape.
- **`node.outlineStroke()` is unreliable for icon art.** It is a node method, not `figma.outlineStroke`, and:
  - its result lands offset by the parent section and frame position;
  - round caps on open paths can come back flat;
  - whole subpaths can go missing.

  Build stroke outlines yourself with `tube()` and `tubePrims()` from `shapes.js`.
- **`node.clone()` can land in page coordinates,** not inside the original's parent. Boolean operations on such a clone silently miss: the cut lands thousands of pixels away and nothing is subtracted. Always `dup(node, parent)`, which re-parents the clone and restores `x`/`y`.
- **Boolean results:** `figma.flatten([figma.subtract(...)])` can throw "Failed to apply flatten operation". Keep the live `BOOLEAN_OPERATION` node instead: it takes fills, strokes, effects, masks and exports.
  - `figma.subtract([a, b])` subtracts the upper layers from the *bottom-most*, so make sure the base is lowest.
  - **Remove any intact copy you made only for cutting** (`Bsrc.remove()`). A leftover copy renders on top as an untouched shape and looks like a weave bug.

## Masks and clipping
- **Making a mask:** clone the silhouette, set `isMask = true`, put it *below* the clipped nodes, and group them together.
- **Re-aligning the mask:** after `figma.group`, the clone can be offset. Fix it by comparing `absoluteBoundingBox` with the source and nudging `x`/`y` (`clipTo` does this). Strip the mask's effects and give it a solid fill.
- **Draw order inside the clip group:** keep teeth inside the mouth clip group, above the mouth. Keep the eye, nostril and brow above the clip group.

## Gradients
- **Gradient space:** `gradientTransform` maps node space to the unit gradient box, which is the inverse of the intuitive mapping. `radAbs` and `linAbs` take absolute points and invert for you.
- **Linear gradients on non-square boxes:** the perpendicular vector must be `(-dy*h/w, dx*w/h)`, or the gradient shears.
- **Recolouring:** to recolour while keeping the lighting, replace `gradientStops` only (`restop`, `tint`).

## Effects
- **Drop shadows:** need `showShadowBehindNode: false` for translucent shapes, and `spread: 0`, `visible: true`, `blendMode: 'NORMAL'`.
- **Blur:** `LAYER_BLUR` on gloss and blush gives the soft airbrushed highlights.

## Text
- **Fonts:** `await figma.loadFontAsync({family, style})` before setting `characters` or `fontName`. Inter Bold and Inter Medium are always available.
- **Text gradients:** a gradient fill on text uses the text node's box (`linAbs(boxOf(t), ...)`).

## Screenshots and exports
- **`figma_capture_screenshot`:** needs `scale >= 0.5` and times out on big sections.
- **Exporting reliably:** use `exportAsync({format:'PNG', constraint:{type:'WIDTH', value:N}})` and `figma.base64Encode`, then write the file locally (`scripts/export.sh`).
- **Shell image tools:** run them (`sips`, `magick`) under `timeout`. An empty path makes `sips` hang forever.

## Tooling hygiene
- **Building call JSON:** build it with `printf` or a heredoc. IDs pasted with newlines break the JSON (control characters).
- **Batch size:** keep each `figma_execute` call to about one row (3 icons). Larger batches hit timeouts and lose all their work at once.
- **Re-runs:** make every build script idempotent by deleting its own tagged nodes first. Re-runs then replace the work instead of stacking copies on top of the original.

## Layout and sections
- **Don't resize a section on every build.** A helper that runs `resizeWithoutConstraints(w, 1800)` whenever the width is below a threshold will shrink the section height on each later build, and the section background then cuts off behind the lower rows. Only grow: `Math.max(sec.height, needed)`.
- **Template frames are locked** ("BG (Do not export)", grid, shape). The API can still edit them: set `locked = false`, change the node, then restore `locked`.

## Tooling hygiene (additions)
- **Long results:** `figma-call.mjs` used to cut printed results at about 12,000 characters, which broke `JSON.parse` on base64 images. It now writes the full result to `result_*.json`, saves a base64 PNG as `.png`, and prints a short summary (`savedTo`, `png`, `preview`). `FIGMA_CALL_MAX` changes the limit.
- **`export.sh` needs three arguments.** zsh doesn't word-split `$var` in `for p in "A 1:2"; do set -- $p`, so call it explicitly for each node.
- **zsh arrays are 1-indexed** (`names=("" a b); ${names[1]}` is `""`). Mapping layer numbers to filenames through an array silently shifts every file by one. Use a `case` statement, and check one exported file's contents (for example, the path count) before reporting.
- **There is no PIL on a stock macOS.** Use `scripts/png-sample.mjs` to read pixels, and `sips -c H W --cropOffset Y X` (under `timeout`) to crop for a 2× zoom check.
- **Project scripts must not redeclare library helpers.** `run.sh` prepends `core.js`, `shapes.js`, `character.js`, `family.js` and `glass.js`, so a project file that declares `const poly`, `dup`, `fatStar` and similar throws "Identifier has already been declared".

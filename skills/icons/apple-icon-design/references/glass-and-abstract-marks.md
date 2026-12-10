# Abstract marks and glass materials

The character workflow covers mascots. Many brand icons are instead **one abstract mark plus a material**: a monoline letter, a woven ring, a folded ribbon, rendered in frosted glass, pearl, satin or chrome. This file holds the recipes that worked and the reasons behind them. Helpers are in `scripts/lib/shapes.js` and `scripts/lib/glass.js`.

## 0. Directions before pixels
- **Propose 3–4 directions** when a brand brief arrives, each as concept + form + material + background. Recommend one, then build them all side by side.
- **Concept beats ornament.** Each mark should carry one idea from the brand, for example "two readers woven together" or "handoff loop".
- **Ask only what changes the build:** colour rules, whether the icon must also work as the logo, and which directions to show.
- **Measure the references** (see below) and write down what they share, typically: one continuous form, a material doing the work, a dark or saturated single-colour background, and a lit rim on the squircle.

## 1. Measuring references (no eyeballing)
- Export each reference at 1024 and sample it with `node scripts/png-sample.mjs ref.png x,y …`.
- **Rim width and falloff:** `--col 512 0 60 4`. App icon references typically show a light band about 24 px wide fading inward. `iconFrame` now adds this rim by default (`rimEffects`). It measures #9DDBFD → #48B6FA on blue and #7B → #1E on black. For custom frames, call `f.effects = rimEffects({ top, bottom, rim? })`.
- **Tube cross-section:** `--row y x0 x1 4` across a strand gives its width, edge brightness and interior colour. In the references the frosted tubes were about 90 px wide, with a #F5FFFC edge and a #E0F2FF interior.
- **Background stops:** sample the top, centre and bottom.

## 2. Monoline marks (letters, loops, ribbons)
- **Don't use `node.outlineStroke()`.** It returns geometry offset by the parent's position, can drop round caps, and sometimes loses whole subpaths. Build the tube yourself with `tube(parent, name, svgCentreLine, width)`, which samples the path, offsets both sides, adds round caps and unions the result.
- **Letters:** draw the bowl and the stem as two centre-lines whose ends tuck into each other, then union them. Shift the result with `tfPath` to centre it optically.
- **Stroke width:** about 100 at 1024 still reads at 120 px (~12 px). Thinner strokes vanish.
- **Frosted-tube look:**
  - a light linear fill (white → bg-tinted, 3 stops);
  - a 6 px white INSIDE stroke for the bright glass edge;
  - an inner shadow tinted with the background colour from below (0, −14, 22);
  - a white inner edge (spread 3, radius 4);
  - two drop shadows in the background's deep shade;
  - a blurred specular ellipse on the top curve.

## 3. Woven rings (two strands)
- **Geometry:** `waveRing(C0, R0, A0, N, ±1)`. The two strands cross 2N times. Their centre-lines are at most `2*A0` apart, so the strand width W must stay **below 2·A0**, or the strands never separate.
- **Glossy (opaque) weave:** draw strand A, then strand B. At every other crossing, lay a copy of A clipped by a **soft alpha mask** (radial gradient, maskType ALPHA, radius ~92). The copy matches A pixel for pixel, so the cut is invisible.
- **Flat weave (no shading):**
  - Masks leave nubs here, so cut real gaps instead.
  - Make the cutter the full over-strand widened by G, intersected with `crossWedges(...)` for alternate crossings.
  - **Set G = 2·A0 − W.** The cut gap then equals the natural gap between the strands at their widest, and the dark outline width stays even. A mismatch makes it swell and shrink around the ring.
  - Wedge edges fall midway between crossings, so the cutters never leave end notches.
- **Translucent glass weave:**
  - Masks don't work: a translucent clone over its own original doubles the opacity.
  - Use `overUnder(parent, base, other, crossWedges(...), name)` on **both** strands. It returns over pieces (base minus the crossing) and under pieces (just the crossing).
  - Stack order: all under pieces, then all over pieces.
  - **Dim the under pieces** (opacity ~0.45, no drop shadow), or the clear strand lets the one beneath show through at full strength and the weave reads backwards.
  - Keep the results as live boolean nodes. `flatten()` of a subtract can fail.

## 4. Glass material (`glassPaint`)
- **Fill:** a linear gradient with alpha, running top-left → bottom-right.
  - Clear glass: white 0.6 → 0.3 → 0.2.
  - Smoked glass: grey 0.45 → 0.42 → 0.55.
  - Frosted glass: alpha 0.8 or more.
- **Edge:** a gradient INSIDE stroke, 4 px, white at alpha 1 → 0.5 → 0.75.
- **Effects:** BACKGROUND_BLUR (20–45), a drop shadow, a white inner shadow from the top, and a softer one from the bottom.
- **The two strands need different values**, for example clear designer and smoked agent, or the crossings don't read.
- **Specular streaks** (`edgeStreak`): ride a **constant side** of the tube, outer edge for the specular and inner edge for the reflection, at 0.25·W from the centre-line, 12 px wide, blur 5, with a fill gradient that fades away from the light.
  - **Don't** pick the side per point from the light direction. The streak then swerves across the tube wherever the strand turns, an S-wobble the user spotted immediately.
  - Clip each streak to its piece and dim the under-piece streaks (~0.35).
- **Spark or focal gem:** a solid fill with a soft glow. Use `fatStar(q=0.3)`; at q=0.12 it disappears at 120 px.

## 5. Backdrop: light, not blobs (`studioBackdrop`, `DARK_STUDIO`)
- Glass only reads if there is something behind it to blur. **Don't use blurred solid ellipses** for that: blurring a solid shape leaves a flat bright plateau with a visible edge, which reads as a blob and as harsh contrast. (Inside the ring it measured #737373 on black, and the user called it "super contrast".)
- **Use full-frame radial gradients with long falloff (5 stops):**
  - a key light top-left, matching the specular direction;
  - a dim fill light bottom-right;
  - a small halo behind the focal element;
  - a vignette (transparent in the middle, alpha 0.7 at the edge) to keep the corners deep.
- **Add a contact shadow and a faint caustic under the mark,** offset away from the light. Blurred thick rings at 0.55 black and 0.07 white work.
- **Don't overcorrect.** A wide key light (r 720) washed the whole background to flat grey and killed the sparkle. The approved balance: inside-ring luminance about #57 → #29 across the ring, corners #0C–#25. **Measure it with png-sample.**

## 6. Colour and mode explorations for abstract marks
- **colorhunt.co:**
  - Fetch real palettes with `curl -s -X POST https://colorhunt.co/php/feed.php --data "step=0&sort=popular&tags=<tag>&timeframe=4000"`. The `code` field is 4 hex colours concatenated.
  - Sort by likes, and cite each palette and its like count in the row subtitle.
- **Mood sets that landed:**
  - **Black** (sand/taupe satin on near-black);
  - **Flat** (solid fills, cut-gap weave);
  - **Fun** (candy glass on pink).
  - Then for the black favourite, the **B&W set:** Chrome, Flat, Line (one strand outlined) and Inverse (light mode).
  - Then **Glass:** clear and frosted, each in dark and light.
- **Inverse on white:** a silver strand vanishes. Drop the light strand to a mid-grey (#D6 → #7C) so the strands separate by value. Tinted mode needs that too.
- **Light glass:** use a grey edge stroke (white edges are invisible on white), with a softer streak on the dark strand (specK ~0.4) and a crisp spark (inner glow ~0.2).

## 7. Verify
- Run `scripts/check-sheet.sh` for every finished variant (1024, 120 and 58 on light and dark, plus Tinted). Clear glass softens into a ring at 120 px; frosted versions read best on the home screen. Say so in the report.
- **Zoom the problem area:** export at 2048, then `sips -c H W --cropOffset Y X file.png` (note the order: height and width, then offset Y and X). Notches, wobbles and seams only show at 2×.
- Check the layer tree (`children.map(name,type,x,y,w,h)`) when a render looks wrong. Most "mystery" bugs were nodes in the wrong place or leftovers, not paint problems.

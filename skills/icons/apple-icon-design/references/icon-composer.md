# Handing an icon to Icon Composer (Apple's App Icon Template)

Apple's official Figma template ("App Icon Template for iOS, iPadOS, macOS and watchOS", WWDC25 *Create icons with Icon Composer*) is how a finished icon becomes a Liquid Glass app icon. Read this before putting any icon into it.

## The one thing to understand first: flat now, glass later
- **Icon Composer adds the glass.** At render time the system applies translucency, background blur, specular highlights and shadow to each layer, and generates the Default, Dark, Clear and Tinted appearances from the same layers.
- **So Apple wants the layers flat:** solid (or simple gradient) vector shapes, no baked blur, shadows or specular streaks. Baked effects get doubled by the system and break Dark, Clear and Tinted.
- **But a flat template looks nothing like the glass design in Figma.** A designer who approved a glass icon and then sees grey flat shapes in the template will think the glass was lost. This happened: the user asked "I don't see glass there?"
- **Always deliver both, side by side, labelled on the canvas:**
  1. **Flat — Icon Composer source** (Apple-recommended): the original template, filled with flat layers. Export layers as **SVG**.
  2. **Glass — baked (what you see)**: a copy of the template carrying the approved glass artwork split into the same layers. Export layers as **PNG**, because blur and shadow effects don't survive SVG export reliably, and tell the user to turn Liquid Glass off or down for those layers in Icon Composer.
  3. **App Store master**: the baked version, square and full-bleed, exported at 1024 PNG (opaque, no rounded corners, no transparency).
- Say this in the first message, not after the user notices.

## Template anatomy (find it with `findIconTemplate()` in glass.js)
| Child | Role |
|---|---|
| `BG (Do not export)` | Preview only, locked. The real background is set in Icon Composer. Unlock it via the API (`node.locked = false`), set the fills, and lock it again. |
| `1 – Layer` … `4 – Layer` | Export frames, 1024 at the same origin, SVG and "contents only". **1 is the back, 4 the front.** Ships with placeholder ellipses: remove them. |
| `Grid (Do not export)` | Locked overlay: subdivisions, diagonals, and circles (outer ≈ 820 at 102,102). Keep the art inside the outer circle. |
| `App Icon Shape (Do not export)` | Locked squircle mask overlay. |

Use `templateParts(T)` to get `{ BG, layers[4], grid, mask }`.

## Mapping a design onto the four layers
- **Think in depth, not in parts.** Icon Composer stacks layers as glass panes, so a layer shows through the ones above it.
- **Rename the layer frames** with their number kept (`1 – Weave Under`, `2 – Designer Strand`, …). Icon Composer uses the file names as layer names.
- **Woven or interlocking marks** map well. Put every *under* piece (the hidden part of each strand at a crossing) on layer 1 and the *over* pieces on layers 2–3. Icon Composer then renders glass-on-glass crossings natively.
- **Mascots:** background details or ground on 1, body on 2, face (eyes and mouth) on 3, badge or props on 4. This matches the Liquid Glass notes in `apple-icon-specs.md`.
- **One crisp focal element** (a spark, an eye) usually goes on the top layer, mostly opaque.

## Recipes
- **Flat template:**
  - Build the shapes straight into the layer frames. They share the icon's 1024 coordinates, so `shape(layerFrame, …)` works unchanged.
  - Give each piece a solid fill and **no strokes or effects**.
  - Set `BG.fills` to the background gradient as a preview.
- **Baked template:**
  - `T2 = T.clone()`, place it beside the original, and rename it "App Icon Template · Glass".
  - `bakeIntoTemplate(approvedIcon, T2, route)` routes each node by name: backdrop nodes go to `'bg'`, under pieces to `0`, and so on.
  - Verify by sampling pixels from a clean export (`exportTemplateClean`) against the approved icon's export. They should match exactly.
- **Exports:**
  - Flat layers: `exportAsync({format:'SVG', contentsOnly:true, svgOutlineText:true, svgIdAttribute:false})`. These are 1024×1024 with positions kept.
  - Baked layers: `exportAsync({format:'PNG', contentsOnly:true, constraint:{type:'WIDTH', value:1024}})`, transparent outside the art.
  - Write images with `saveB64` (see `figma-call.mjs`). A long result that gets printed is now auto-saved to a `result_*.json` or `.png`, not cut off.
- **Labels:** put a title and a one-line subtitle above each template, saying what it is for and its export format, so the canvas explains itself.

## What to tell the user to do in Icon Composer
- Set the background (solid or gradient) to match the BG preview.
- Import the four layers in order (1 is the back).
- Flat route: keep Liquid Glass on. Adjust each layer's translucency and opacity to recreate the design. For example, make one strand clear and another smoked.
- Baked route: turn Liquid Glass off or down for the baked layers so the glass isn't doubled.
- Check the Dark, Clear and Tinted previews. Tinted needs the layers to separate by value, not only by hue.

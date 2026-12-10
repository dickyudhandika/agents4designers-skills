# Character (mascot) icons and families

## Spec format (used by `buildCharacter`)
A spec describes one character in its own 1024 "design space". The variant transform `T` scales, moves and mirrors it into the icon.

```js
{
  name: 'Triceratops',          // group name in Figma
  label: 'Triceratops',         // row title / label text; also the re-run tag "[label]"
  head: [740, 470],             // head centre: close-up and happy variants frame around it
  k1: 1.65,                     // close-up zoom
  herb: true,                   // true → happy variant munches a leaf; false → sparkles
  groundX: 470,                 // optional ground-shadow centre for chibi
  layers: [                     // drawn bottom → top
    { n: 'Far Legs', f: 'far',   p: [...prims] },
    { n: 'Body',     f: 'body',  p: [...prims] },               // n:'Body' is the markings clip
    { spots: [[x, y, r], ...] },                                 // soft pale spots
    { n: 'Frill',    f: 'light', p: [...prims] },
    { n: 'Head',     f: 'body',  face: true, p: [...prims] },    // face:true is the mouth clip
    { n: 'Horns',    f: 'horn',  p: [...prims] },
    { n: 'Stripes',  f: 'mark',  p: [...prims] },                // auto-clipped to Body
  ],
  face: {
    eye: [x, y, size],
    mouth: [[sx, sy], [ex, ey], thickness],   // the smile runs from s towards e, overshoots, gets clipped
    teeth: [0.5, 0.68, 0.86],                 // optional fractions along the mouth
    nostril: [x, y], cheek: [x, y, r], gloss: [x, y, rx, ry, rot?],
    brow: 'M ... path',                       // optional stroke
  },
}
```

**Primitives:**
- `['e', cx, cy, rx, ry, rot]`: an ellipse.
- `['c', x1, y1, r1, x2, y2, r2]`: a tapered capsule, for necks, tails, legs, spikes and feathers.
- `['p', 'M ... Z']`: a raw path.

All the primitives in a layer are unioned into one vector.

**Fill kinds:**
- `body`: the main gradient.
- `far`: body darkened, for limbs behind.
- `light`: pale, for frills and crests.
- `accent` (alias `navy`): the contrast colour, for wings and feathers.
- `horn`: white to pale.
- `mark`: translucent stripes.

**Shared helpers in `assets/dino-specs.js`:**
- `legsBiped`, `legsQuad`: leg sets.
- `amSp`: a row of neck spines.
- `anFr`: a spiky frill.
- `triScal`: a scalloped frill.

Copy them for other animals. Load the file with `EXTRA=assets/dino-specs.js scripts/run.sh build.js`.

## The 3-variant family
Each character gets the same 3 variants, so 10 characters read as one set:

1. **Close-up:** the head fills the icon at `k1`, centred on `head`, with the build badge. It's the most legible at small sizes.
2. **Chibi:** the whole body at k=0.9, centred, with stubby rounded feet and a blurred ground shadow. It shows off the silhouette.
3. **Happy:** mirrored to face left at k=1.25, with closed arc eyes. Plant-eaters hold a leaf in the mouth; meat-eaters get 3 sparkles.

Lay them out as one Section, with one titled row per character and 3 columns (`buildFamilyRow`):
- column width 1184 and row height 1500;
- labels "Name · variant" under each icon.

To update one character, edit its spec and re-run only its row.

## Keeping characters distinct
Similar species (T-Rex, Giganotosaurus, Megalosaurus) collapse into one blob at icon size. Give each one **signature feature**, exaggerated well past realism, and make sure it survives in all 3 variants:
- **Long neck and dome crest:** brachiosaurus.
- **Spiky fan frill and twin crests:** dilophosaurus.
- **Tall double rows of spines:** amargasaurus.
- **Big scalloped frill and 3 white horns:** triceratops.
- **Navy feathered wings, tail fan and head tuft:** microraptor.
- **Slim, stiff tail, sickle claw and feather tufts:** velociraptor.

When two still look alike, change the **head shape** (boxy vs long and low) and the **posture** (upright vs horizontal) before adding more decoration.

## Lessons from review (what looked wrong, and the fix)
| Looked like | Cause | Fix |
|---|---|---|
| Nessie / a snake | Head too small on a long neck | Enlarge the head and crest; recentre the composition on the head |
| Table legs | Straight capsule legs with flat ends | Taper the legs and add round foot ellipses wider than the leg |
| A feather, not a leaf | Leaf too thin, same hue as the bg | Bigger leaf with a mint→white gradient, a vein stroke and a drop shadow |
| Wool / a cloud | A frill made of many round bumps | Spikes radiating from one centre (capsules tapering to r≈15) |
| Fingers | Wing feathers as parallel thin capsules | A fanned set of wide feathers in the accent colour, raised from one pivot |
| A plank | Body ellipse too long and flat | Rounder body (rx≈ry), with a curved tail made of 2 capsule segments |
| A tooth poking above the lip | Tooth seated on the straight s→e line | Seat teeth along the lip curve, inside the mouth clip |
| Spines invisible | Too short relative to the body | Lengthen until they read at 120 px |

Always export the chibi variant at 120 px. If the character can't be named from its silhouette at that size, the signature feature isn't strong enough yet.

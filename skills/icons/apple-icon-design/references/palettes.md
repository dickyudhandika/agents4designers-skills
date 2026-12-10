# Palettes and colour variants

## Turning a short palette into an icon theme
A palette from colorhunt or a client gives 3–5 flat colours. An icon needs:
- a long, smooth body gradient;
- a background that contrasts with it;
- one accent for the eye and mouth;
- tinted shadows.

1. **Assign roles:**
   - The most saturated warm colour is the subject (body).
   - The cool or complementary colour is the background.
   - The darkest colour is the ink and accent (eye, mouth, wings).
   - The palest colour is for highlights and frills.
   - The subject must contrast with the background in both hue and value, or it disappears in the tinted and dark modes.
2. **Build the body gradient with 8–12 stops:**
   - Start from a near-white tint of the subject (the highlight), through the subject colour at about 0.5, to a deeper, slightly hue-shifted shade at 1. Shift the shadow toward red or violet; don't add black.
   - Add the stops as `[[pos, '#hex'], ...]` and apply them with `radAbs` from the top-right light point.
3. **Bridge distant hues:**
   - When a gradient must travel between far-apart hues, such as orange to blue, the RGB midpoint goes grey and muddy.
   - Insert 3–5 bridge stops that go *around* the colour wheel through saturated colours. For example, orange → coral → pink → lilac → periwinkle → blue.
   - This is what fixed the muddy middle of the "Shore" theme.
4. **Background:**
   - Use a diagonal base gradient between two close shades of the background colour.
   - Add a lighter glow at the top right, behind the subject's lit side.
   - Add a deeper glow at the bottom left.
5. **Shadows:**
   - The drop shadow takes the background's deep shade at about 0.25–0.3 alpha.
   - The inner shadow is white at about 0.18 alpha, top inset.
6. **Accent:**
   - Make the mouth a 3-stop linear gradient (light → mid → deep) across its length.
   - Make the eye a vertical 2-stop gradient with a white highlight dot.
   - Use the same accent for wings and feathers so the family stays consistent.
7. **Badge text:** a gradient from the subject colour into the accent, on a white pill.

Write the result as a theme object, copying the keys of `THEMES.bubblegum` in `scripts/lib/character.js`. Every builder takes `theme`.

## When asked to "explore colours"
- **Deliver 3 directions with distinct moods,** not 3 shades of one idea. For example: Popsicle (bright, primary), Sherbet (soft pastel) and Bubblegum (pink on teal).
- **Pull directions from colorhunt.co "popular"** if the user points there. Pick palettes with one saturated warm colour, one clean cool colour and one dark ink, because those map cleanly onto the roles above.
- **Show each direction twice:** once as the hero icon, and once as a "· Release" variant without the badge, so the user sees both build channels.
- **Label each icon with its name and mood,** for example "Shore · sunny warm → sky blue".
- **When the user picks one,** make it the theme for everything that follows, such as new characters and families, and stop exploring.

## Worked themes
- **bubblegum:** pink body #FFE6EE → #FC5185 → #B83C8B on teal #3FC1C9, with navy #364F6B accents. Glows #9BE6E9 at the top right and #2AA3AE at the bottom left. Very joyful and readable at small sizes.
- **shore:** from #FFE9A9 / #FFCB56 / #FF933E / #73A5CA. A 12-stop body from cream through yellow and orange, bridged via coral, pink and lilac to sky blue, on a cream-to-pale-blue background with orange-brown accents.
- **marigold:** an all-warm body (#FFF9E6 → #FFCB56 → #FF933E → #F2772F) with blue mouth and eye accents (#6E9FC6 → #1F4166). It shows the "warm body, cool details" pattern.

## Recolouring an existing icon in place
1. Clone the frame and place it beside the original.
2. Find the nodes by name, then replace the fills with `restop(paint, stops)`. This keeps each gradient's transform, so the lighting stays put.
3. Recolour the drop-shadow colours in `effects` to the new background tint.
4. Use `tint(paint, '#hex')` to recolour a glow while keeping its alpha falloff.

The original icon's layer names are the contract: inspect them first.

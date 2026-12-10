# Apple app icon specs (what matters when drawing in Figma)

## Canvas and shape
- **Master size:** 1024×1024 px for iOS, iPadOS and the App Store. Smaller sizes are generated from it, so draw everything at 1024.
- **Corner shape:** Apple uses a continuous-curvature "squircle", not a plain rounded rectangle.
  - In Figma, approximate it with a corner radius of about 22.37% of the side (229 px at 1024) and corner smoothing at 60%, which is Figma's "iOS" preset.
  - `iconFrame()` does this.
- **App Store / Xcode master:** a square, opaque, full-bleed image. Don't pre-round the corners, don't use transparency, and don't add a drop shadow outside the shape; the system applies the mask. Use `iconFrame(..., { square: true })` for the export master and keep a rounded copy for presentation.
- **Safe area:** the mask clips the corners. Keep the focal subject (eyes, face, logo) inside roughly the central 80%. Body parts can bleed off the edges, and that often looks better, as in a close-up, but nothing important should sit in a corner.
- **macOS (pre-Tahoe style):**
  - The icon body is a rounded square of about 824×824 centred on the 1024 canvas.
  - The ~100 px margin is transparent and leaves room for the drop shadow the template expects.
  - Content may overhang the body slightly for depth.

## Appearance variants (iOS 18+)
- **Default (light):** the full-colour design.
- **Dark:**
  - Provide the foreground artwork on a dark or transparent background; the system supplies a dark gradient behind transparent areas.
  - Darken or remove a bright background, keep the subject's saturation, and lift dark details such as navy eyes so they stay visible.
- **Tinted:** a grayscale version that the system tints. Make sure the subject separates from the background by value, not only by hue. Check it by desaturating the export.

## Liquid Glass (iOS / iPadOS / macOS 26, Icon Composer)

> For the hands-on workflow with Apple's Figma App Icon Template (layer mapping, flat vs baked, export formats, what to tell the user), see `icon-composer.md`.
- **Layers:**
  - Icons are built from layers: a background, plus foreground layer groups (Icon Composer allows a handful of groups).
  - The system adds specular highlights, translucency, blur and shadow to each layer.
  - So keep layers flat and simple. Heavy baked-in gloss and shadows double up with the system ones.
- **Modes:** Default, Dark, Clear (light and dark) and Tinted.
- **Export from Figma:**
  - Export the background and each foreground group as separate layers (SVG or PNG) at 1024.
  - Name the groups in Figma to match, for example `BG`, `Body`, `Face`, `Badge`, so the hand-off is direct.
- **Liquid Glass versions of a mascot:**
  - Keep the silhouette and its gradient.
  - Reduce or remove the inner and drop shadows and the gloss ellipse.
  - Put the face details (eyes, mouth) on their own group.

## Legibility at small sizes
- **Approximate home-screen sizes:** iPhone 60 pt (120/180 px), Spotlight 40 pt (80/120 px), Settings 29 pt (58/87 px).
- Export at 120 px and 58 px and look at them:
  - Does the subject still read?
  - Does the badge text survive?
  - Thin appendages (spikes, feathers, fingers) disappear first, so make them thicker.
- Text: avoid words other than a short build badge or a brand mark. Apple's guidance discourages text because it's illegible at small sizes and duplicates the app name.

## Design principles (Apple HIG spirit)
- One focal point, recognisable at a glance; a simple, bold silhouette.
- Consistent light direction across a family. Here that is top-right highlight and bottom-left shade.
- Avoid photos, screenshots, and replicas of UI or Apple hardware.
- A family of icons (alternate icons, build channels) should share the canvas, lighting and palette logic, so they read as one product.

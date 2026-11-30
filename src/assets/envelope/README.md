# Envelope opening assets

Generated with the built-in image generation tool, using `wedding-site (1)/img/envelope.png` as the visual reference. Original generated PNGs are retained in the image tool's output directory; these project copies are WebP encodings with transparency preserved. The seal is resized to 640px for web delivery.

- `palm-upper-right.webp`: 1536 × 1024 transparent arching palm cluster.
- `palm-lower-left.webp`: 1254 × 1254 transparent fan of palm blades.
- `gold-palm-seal.webp`: 640 × 640 transparent gold palm-tree wax seal.

The envelope body and hinged flap are SVG/CSS in `src/EnvelopeIntro.jsx` and `src/envelope.css`, allowing a real opening sequence instead of animating a flat photograph. Great Vibes is bundled with its SIL Open Font License in `src/assets/fonts/` for the original script-style “Click to Open” lettering.

## Final generation prompts

### Upper-right foliage

Use case: background-extraction / precise-object-edit. Project asset: upper-right palm foliage cutout for an animated wedding invitation. The supplied reference establishes the exact look, leaf species, colors and placement. Generate ONLY the upper-right cluster of arching pinnate palm fronds from the reference, on a genuinely transparent background. No envelope, no seal, no text, no paper or background. Preserve the reference's luminous yellow-green narrow leaflet tips and darker forest-green overlapping fronds, top-right origin with graceful downward and leftward-reaching branches. Improve the leaf edge quality and natural fine vein detail, refined photographic botanical cutout rather than jagged low-res or plastic CGI leaves. Isolated cluster occupies the upper and right edges, generous transparent lower-left area. Same top-down flat-lay perspective and soft directional daylight. Wide 3:2 canvas, high resolution. Keep the same elegant tropical composition, do not add flowers or other plants.

### Lower-left foliage

Use case: background-extraction / precise-object-edit. Project asset: lower-left palm foliage cutout for animated wedding invitation. Reference image shows the exact original look. Generate ONLY the lower-left fan of long narrow pointed green palm blades, isolated on genuinely transparent background. Do not include envelope, wax seal, text, background, flowers or branches from the top-right. Match reference composition: blades originate just beyond the bottom-left corner and spread diagonally toward the upper-right, elegant long spear-shaped leaves, brightest yellow-green thin blades interspersed with deep rich green, sparse gaps exposing transparency. Improve natural vein details, edge clarity and botanical realism without changing the plant silhouette or color family. Refined photographic tropical flat-lay cutout, soft daylight. Square high resolution canvas with clear transparent upper-right area. All individual leaf tips clean and sharp, no hard rectangular backdrop, no cast shadow plane.

### Gold wax seal

Use case: background-extraction. Extract/recreate ONLY the original gold wax seal at the center of this reference image, on genuinely transparent background, centered in a square canvas with modest transparent padding. Preserve its exact look: round slightly organic scalloped irregular wax perimeter, pale champagne-gold raised rim, recessed circular inner medallion with a delicate etched single palm tree centered vertically. Top-down face-on perspective, warm satin metallic gold, original soft bevel highlights and subtle realistic wax texture. Improve clean fine detail and edge resolution. No text, no letters, no ribbon, no envelope, no foliage, no background. Do not redesign the seal or palm emblem. Large crisp high-resolution asset appropriate to a burgundy tropical wedding envelope.

# TRIN3OS brand guide — V36.2

## Identity
- Name: TRIN3OS (with numeral 3). Trin is the assistant's informal name.
- Primary tagline: Three pillars. One intelligence.
- Mission: Intelligence that connects your world.
- Motto: Think. Connect. Evolve.
- Product description: Personal AI, social connection, creation and planning.
- Use British English, sentence case for controls, plain labels and factual capability claims. Do not imply that the platform trains its own foundation model or offers features that are not active.

## Canonical artwork
The approved metallic T3 emblem and matching silver/blue wordmark are in backend/trin3os-brand.mjs. Do not redraw the silhouette, distort its proportions, or use an alternate vector interpretation without founder approval.
- Home and AI: reuse the reconstructed transparent emblem; the home wordmark uses the same transparent treatment. Keep reflection inside the artwork, with soft blue halo and no visible rectangular matte.
- Browser/PWA SVG: original emblem centred on a black square with padding. The existing Apple touch PNG is a lower-colour-depth raster approximation and remains a candidate for replacement with a properly exported approved master.
- Navigation: circular emblem, black intentional icon surface and electric-blue edge.
- Never describe raster upscaling as native HD. The current emblem source is 224 × 179 pixels; a higher-resolution approved source is still needed.

## Colour
| Role | Value |
|---|---|
| Canvas | #000000 |
| Panel | #091117 |
| Electric blue | #00B4FF |
| Silver | #C0C7D1 |
| Primary text | #F3F7FB |
| Supporting text | #B6C9D6 |
| Keyboard focus | #7CDEFF |

Use blue for action/selection, silver for identity, and black for visual depth. Keep destructive and error states recognisable without relying on colour alone. Decorative effects must not compete with reading or interaction.

## Typography
Use system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif. Native system typography avoids external font requests, loading delays and licensing dependencies.
- Body weight 400, label 600, heading 700.
- Normal reading line height 1.5, heading line height 1.25.
- Keep editable text at 16 CSS pixels on mobile to reduce unintended iOS zoom.
- Keep concise headings, natural spacing and wrapping; no artificial tracking for normal prose.
- Metallic wordmark is artwork, not a replacement for accessible text labels.

## Motion and interaction
Preserve the approved homepage composition, shimmering emblem/wordmark, breathing halo, shooting stars and orbital group/profile views. Respect system Reduce Motion and the device motion toggle. Keep controls accessible, with visible keyboard focus. Never use animation as the only indication of state.

## Release acceptance
Check the live uncached /social/version.json, test mobile layout at 320/390/430 px, run regression plus Chromium and WebKit suites, and review the actual deployed app on the founder's phone. Automated tests do not establish subjective visual quality. Do not assign a final score until the visual approval is recorded.
Outstanding: higher-resolution master, Apple touch raster export, domain/email, formal brand clearance, independent device review.

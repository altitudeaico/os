# Butterflii Art Studio on Family TV

Home card "Butterflii Art Studio" (dest `butterflii`, after Elsie's World) opens `hub/fos-butterflii.js`:
the studio, a gallery wall walked with left/right, a closer look at each painting, commissions and Meet Elsie.

- **QR codes** are made on the TV and open `butterfliiartstudio.com/commission-enquiry.html?reference=<slug>`, the shop's live form with that painting already ticked. The TV never receives what people type.
- **Paintings** show straight away from `hub/butterflii/works.json`, then the TV reads the shop's public `assets/gallery-data.mjs`, so paintings added to or removed from the shop follow without a TV release. If the shop cannot be reached, the saved copy stays up. Refresh that copy with `node scripts/sync-butterflii.mjs <butterflii checkout>`.
- **Public information only**: no prices, stock, orders or customer details, in line with the Family OS decision in altitudeaico/butterflii. Past works are not for sale; wording is from the live site.
- **Movement**: drifting dust (one small canvas, 30 frames a second), leaf-dappled window light, lamp glow, a slow drift in the studio and a sheen on close-ups. Labels and QR codes never move. Off when the device asks for reduced motion; dust stops when the studio closes.
- **Control**: the card appears in Home control, where it can be renamed, moved or hidden. Its `home_cards` row is created the first time it is changed there.
- Wall and room pictures come from the shop's own studio artwork. QR generator: qrcode-generator 2.0.4 (MIT).
- Tests: `node tests/butterflii-tv.cjs`.

# Anchor Still Holds on Family TV

Home card "Anchor Still Holds" (dest `anchor`, straight after Home) plays the Calvary song's music video full screen as soon as it is opened (`hub/fos-anchor.js`).

- **Remote:** OK pauses and plays, left and right skip 10 seconds, Back returns to Home.
- **Open, no code:** the film is drawn artwork and shows no real people. This repository and the website are public, so anyone with the address can watch it.
- **Replacing the film:** H.264, under 50 MB, `-movflags +faststart`, saved as `hub/anchor/film.mp4`, then `scripts/tv-release.sh`.
- **Control:** the card can be renamed, moved or hidden in Home control.
- Tests: `node tests/anchor-tv.cjs`.

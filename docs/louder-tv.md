# Louder on Family TV

Home card "Louder" (dest `louder`, straight after Home) opens `hub/fos-louder.js`, which plays the lyric video `hub/louder/louder.mp4` full screen.

- **Remote:** OK pauses and plays, left and right skip 10 seconds, Back returns to Home. At the end, OK plays it again.
- **Public:** this repository and the website are public, so anyone with the address can watch the film. It shows the family, including the children, and names them.
- **Replacing the film:** keep it H.264, under 50 MB and web optimised (`-movflags +faststart`), then run `scripts/tv-release.sh`.
- **Control:** the card can be renamed, moved or hidden in Home control, like the others.
- Tests: `node tests/louder-tv.cjs`.

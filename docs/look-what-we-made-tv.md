# Look What We Made (2026 family film) on Family TV

Home card "Look What We Made" (dest `roundup2026`, straight after Home) opens `hub/fos-roundup.js`, which plays the family's 2026 roundup film full screen.

- **No code since 31 Dec 2026**, by Bolaji's choice; he confirmed the other parents are happy. The film is still stored in scrambled parts, but `lock.json` carries the key as `open`, so anyone who finds the site can watch it. To lock it again, run `scripts/lock-roundup.py` with a NEW code and without `--open`: copies already published cannot be recalled.
- **Remote:** OK pauses and plays, left and right skip 10 seconds, Back returns to Home.
- **Replacing the film or the code:** `scripts/lock-roundup.py FILM.mp4 CODE_FILE --open` (H.264, under 120 MB, `-movflags +faststart`), then `scripts/tv-release.sh`. With the same code, TVs that already know it stay unlocked. Old encrypted copies stay in git history.
- **Control:** the card can be renamed, moved or hidden in Home control.
- Tests: `node tests/roundup-tv.cjs`.

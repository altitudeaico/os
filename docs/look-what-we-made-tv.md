# Look What We Made (2026 family film) on Family TV

Home card "Look What We Made" (dest `roundup2026`, straight after Home) opens `hub/fos-roundup.js`, which plays the family's 2026 roundup film full screen.

- **Locked.** This repository and the website are public, and the film shows family photos and other families' children. So the film is encrypted (AES-256-GCM, key from a 12 number code by PBKDF2-SHA256, 600,000 rounds), in parts of about 30 MB. Each TV asks for the code once and keeps the key made from it. The code is never in this repository. The card and its art are not locked, and they show nobody.
- **Remote:** OK pauses and plays, left and right skip 10 seconds, Back returns to Home.
- **Replacing the film or the code:** `scripts/lock-roundup.py FILM.mp4 CODE_FILE` (H.264, under 120 MB, `-movflags +faststart`), then `scripts/tv-release.sh`. With the same code, TVs that already know it stay unlocked. Old encrypted copies stay in git history.
- **Control:** the card can be renamed, moved or hidden in Home control.
- Tests: `node tests/roundup-tv.cjs`.

# You Said Yes on Family TV

Home card "You Said Yes" (28 Dec 2026: replaced the "You Showed Up" lyric video, so the ids and folder still say `showedup`; dest `showedup`, straight after Home) opens `hub/fos-showedup.js`, which plays the church teams' thank you film full screen.

- **Locked.** This repository and the website are public, and the film names and shows people from the church, including children. So the film is encrypted (AES-256-GCM, key from a 12 number code by PBKDF2-SHA256, 600,000 rounds). Each TV asks for the code once and keeps the key made from it. The code is never in this repository. The card and its art are not locked, and they name and show nobody.
- **Remote:** OK pauses and plays, left and right skip 10 seconds, Back returns to Home.
- **Replacing the film or the code:** `scripts/lock-film.py FILM.mp4 CODE_FILE` (H.264, under 50 MB, `-movflags +faststart`), then `scripts/tv-release.sh`. With the same code, TVs that already know it stay unlocked; with a new code, every TV asks for it. Old encrypted copies stay in git history.
- **Control:** the card can be renamed, moved or hidden in Home control.
- Tests: `node tests/showedup-tv.cjs`.

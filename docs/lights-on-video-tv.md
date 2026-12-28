# Leave the Lights On: the music video, on Family TV

The animated music video for the family's song, made for everyone: paper cut-out characters and 3D sets, with no family photos or footage. It is separate from the family film (`docs/leave-the-lights-on-tv.md`).

- **Card:** straight after Home, dest `lightsvideo`. OK plays the video at once; there is no menu.
- **Remote:** OK pauses, left and right skip 10 seconds, Back returns to Home.
- **Sound:** the song only, from the raw track.
- **Replacing it:** keep it H.264, under 50 MB and web optimised (`-movflags +faststart`), save as `hub/lightsvideo/film.mp4`, then run `scripts/tv-release.sh`.
- **Control:** the card can be renamed, moved or hidden in Home control.
- Tests: `node tests/lightsvideo-tv.cjs`.

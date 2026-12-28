# Jesus, My Anchor on Family TV

The music video for our own song (28 Dec 2026). It appears on Home twice: a card straight after Home and a feature slide after the welcome. Both use dest `myanchor`, and both start the video straight away.

- **Remote:** in the video, OK pauses, left and right skip 10 seconds, Back shows a short menu (the whole video, The first chorus, The empty tomb, Is Jesus Lord?), and Back again returns to Home.
- **Not the same as** "Anchor Still Holds" (dest `anchor`), which is a different song.
- **Moments** are start and end times in the one file, listed at the top of `hub/fos-myanchor.js`. Check them if the video changes.
- **Public, no family code.** There are no people or family photos in it. This repository and website are public, so anyone with the address can watch it.
- **Replacing the video:** keep it H.264, under 50 MB and web optimised (`-movflags +faststart`), then run `scripts/tv-release.sh`.
- **Control:** the card and slide can be renamed, moved or hidden in Home control.
- Build files are in `altitudeaico/studio`, `productions/calvary/2026-12-28-jesus-my-anchor-video`.
- Tests: `node tests/myanchor-tv.cjs`.

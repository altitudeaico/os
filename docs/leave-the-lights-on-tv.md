# Leave the Lights On on Family TV

The family's Christmas 2026 film, set to its own song. It appears on Home twice: a card straight after Home (after Christmas in season), and a feature slide after the welcome and Christmas slides. Both use dest `lightson`.

- **Card** opens the section (`hub/fos-lightson.js`): Play the film, The big surprise, The guitar solo, The last chorus. **Slide** starts the film straight away (action `play`).
- **Remote:** left and right choose, OK plays. In the film, OK pauses, left and right skip 10 seconds, Back returns to the section, and Back again to Home.
- **Moments** are start and end times in the one film, listed at the top of `hub/fos-lightson.js`. Check them if the film changes.
- **Public, no family code:** owner's choice, 27 Dec 2026. This repository and the website are public, so anyone with the address can watch the film. It shows several households, including children. The card, slide and section pictures have no family photos.
- **Replacing the film:** keep it H.264, under 50 MB and web optimised (`-movflags +faststart`), then run `scripts/tv-release.sh`.
- **Control:** the card and slide can be renamed, moved or hidden in Home control.
- Tests: `node tests/lightson-tv.cjs`.

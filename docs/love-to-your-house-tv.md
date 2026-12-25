# Love To Your House on Family TV

The family's Christmas song film with the dancing snowman. It appears on Home twice: a card straight after Home, and a feature slide after the welcome. Both use dest `lovehouse`.

- **Card** opens the section (`hub/fos-lovehouse.js`): Play the film, The snowman's solo, The blessing, Open the door. **Slide** starts the film straight away (action `play`).
- **Remote:** left and right choose, OK plays. In the film, OK pauses, left and right skip 10 seconds, Back returns to the section, and Back again to Home.
- **Moments** are start and end times in the one film, listed at the top of `hub/fos-lovehouse.js`. Check them if the film changes.
- **Public:** this repository and the website are public, so anyone with the address can watch the film. It shows the family, including the children. The card, slide and section artwork has no family photos.
- **Replacing the film:** keep it H.264, under 50 MB and web optimised (`-movflags +faststart`), then run `scripts/tv-release.sh`.
- **Control:** the card and slide can be renamed, moved or hidden in Home control.
- Tests: `node tests/lovehouse-tv.cjs`.

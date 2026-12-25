# Elsie's World and Emma's World on Family TV

One TV screen shared by both girls (`hub/fos-world.js`), with what each girl has in `hub/fos-elsie.js` and `hub/fos-emma.js`, and the look in `hub/worlds/style.css`.

- **Screen**: a full-size stage, with rows under it. The stage follows the highlighted card. Each World opens on the last frame of its intro video, so the intro glides straight into the menu. If the active intro video is changed, replace `hub/worlds/<name>/scene.jpg` with the new last frame.
- **Remote**: Up/Down change row, Left/Right move along, OK opens, Back steps out one level and returns to the same card. Up from the first row reaches the music button. Play/pause and track keys work where the remote has them.
- **Content** comes from the same tables and admin pages as before, checked every 25 seconds. A row with nothing in it is not shown. If a table cannot be read, what is on screen stays.
- **My Paintings** uses `elsie_artwork`, or the pieces in `hub/butterflii/works.json` while that table is empty.
- **My 5th Birthday** shows `emma_itinerary`. If that table is reused for another day, change the title in `fos-emma.js`.
- **Left alone** for two minutes, the photos fill the screen with a clock. Any button brings the menu back.
- **Lighter pictures**: Emma's nine artwork photos have smaller copies in `hub/worlds/emma`; the original is used if a copy is missing.
- **For slow TV sticks**: only movement and fades are animated, there is no live blur, and pictures load as the highlight gets near them.
- Fonts: Yeseva One, Fredoka and Figtree (SIL Open Font License, `hub/worlds/fonts/LICENSES.txt`).
- Tests: `node tests/worlds-tv.cjs`.

# Olatoye Atmosphere – TV and mobile control
- TV: Christmas → Christmas ambience → Olatoye Atmosphere. D-pad left/right changes scene, up/down changes music volume, OK toggles motion, Back returns to ambience. Existing procedural scenes and carols remain available.
- Phone: Central Control → Olatoye Atmosphere (or TV Now → Atmosphere). Choose a scene to open on Living Room TV; controls include snow, sparkle, family signature, motion, memories, music transport/volume, setup and return to full-screen. Commands report TV acknowledgement or lack of confirmation.
- TV media setup: use the phone's Setup button (or M on a physical keyboard) to reveal the controls on the TV; select local files using the TV/device browser. Files remain in that iframe, are cleared when leaving Atmosphere, and never travel through the command channel. Browser file chooser and playback support depend on the TV. Phone commands control tracks already loaded on the TV, not phone files. 
- Show published booth photos loads existing explicitly approved finished PHOTO outputs using the Christmas catalogue. Existing bucket is public under the documented temporary exception (docs/christmas-media-exception.md). No uploads, storage changes, permission expansion or private media access. No private photos or file paths in remote commands.
- Existing hub_commands table and Realtime channel: this is the legacy public read/write household-trust mechanism, NOT authenticated household control. New commands only accept enumerated actions, bounded values, the existing household and living-room surface, and recent timestamps. The iframe bridge checks same-origin and source. No schema changes. Private authenticated device pairing remains future work; do not use this transport for sensitive data.
- Build: all TV module refs and version.json stamped as one release using scripts/tv-release.sh. Older deployed module files retained in the repository for cache compatibility and rollback.
- Validation: node tests/atmosphere-integration.cjs; node tests/atmosphere-renderer.cjs. Mock DOM and command routing tests, script syntax and release consistency. Physical TV, browser autoplay, device file picker, Realtime end-to-end and live deployment require household acceptance. 

## Unicorn Wonderland live scene and Christmas film
- Unicorn Wonderland opens as a live scene: the unicorn talks, blinks and nods, and a toy train set runs on the snow. `hub/atmosphere/unicorn-live.js` and three.js 0.160.0 (MIT, vendored) load only when the scene opens.
- Phone: Central Control → Olatoye Atmosphere → Make her talk, Choo choo!, Train faster / slower; Christmas film Play on TV / Stop film. Talk, whistle and film open Atmosphere if it is closed. TV: OK makes her talk in this scene (it still toggles motion in the other two; use the phone's Motion buttons here). The film is also a card in Christmas ambience; OK pauses it, Back returns to Atmosphere.
- New commands are `unicornTalk`, `trainToot`, `film`, `filmStop` (no value accepted) and `trainFast` (boolean). hub_commands is publicly writable, so typed text is deliberately not supported: she plays only the recorded lines in this repository.
- Voice: recordings made with the open-source Kokoro model, not a real person. The countdown line follows the TV's own date.
- Fallback: with no WebGL, a lost context or a sustained slow frame rate, the live layer removes itself and the still picture remains; voice and speech bubble carry on. Motion pause freezes the scene.
- Page policy: 'self' added to script-src and media-src only.
- Not yet verified: frame rate, sound and film playback on the physical Living Room TV, and the phone-to-TV path over live Realtime.
- Validation: node tests/atmosphere-unicorn.cjs, plus the two existing Atmosphere tests.

## Christmas on Home
- The Christmas card and hero use the living-room picture (`hub/christmas/home-tree-card.jpg`, `home-tree.webp`), the same artwork as the Christmas at the Olatoyes scene.
- One "Christmas at Home" slide follows the welcome slide while the season is active. It is added in code (`fosChristmasSpotlight`), not in the `spotlight` table, so it disappears by itself after 6 January 2027. OK opens the scene; Back returns to the slide.
- The temporary diagnostic label is hidden while Christmas screens are open. It still shows elsewhere.
- Validation: node tests/christmas-home.cjs

## Christmas ambience menu
- Four picture cards: living room, Butterflii, Talking Unicorn and the film. They replace the three drawn scenes (fireplace, winter evening, tree lights) and the general Atmosphere card. The drawn scenes remain in `fos-christmas-ambience.js`, which the singalong and the phone ambience page still use.
- The diagnostic label is off by default everywhere. Add `?debug=1` to /hub/ to show it. The red STARTUP STALLED notice still appears if boot fails.

## Home Screen control
- `/hub/home-control.html` edits the Home cards (`home_cards`) and slides (`spotlight`) with a preview. It replaces the Home Cards and Home Spotlight pages, whose addresses now redirect. The old Home card thumbnail box wrote to `home_card_overrides`, which nothing on the TV reads, so it is gone.
- The Christmas card and slide have defaults in `season.js`. The first change made in Control saves a row (dest `christmas`; slides also action `atmosphere`), which then overrides words, picture, order or hides it. Season dates still apply.
- Update TV sends the existing `refresh home` command, which now reloads slides as well as cards.

## Family films
- The film card plays The Unicorn and the Butterfly (`hub/atmosphere/films/`). The first film, Christmas at home, stays on the phone buttons.
- Films play by name from a fixed list in `hub/atmosphere/index.html` and `hub/fos-atmosphere.js`. The command never carries an address. To add one, add the file, its name in both lists, and a card or phone button. Keep files under 50 MB.
- Cards pass what to show in the Atmosphere page address (`first=`), checked like any command, so it starts there directly. Commands sent while the page loads wait for it; the 10 second limit starts once it is ready. A film refused with sound starts muted with "Press OK for sound", and a film that cannot play says so on screen.

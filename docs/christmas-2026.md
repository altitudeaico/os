# Christmas World 2026 — master cross-thread checkpoint

## Delivered
- Shared seasonal config: hub/christmas/season.js, default auto December 1 to January 6 inclusive (London calendar). Set config.mode=off to globally disable on reload; local modes auto/on/off supported. No media deletion on revert.
- Original SVG art, scoped TV styling, subtle snow and Christmas countdown (home only, no overlay during playback), reversible Christmas World tile in existing rail, D-pad/back navigation and sections for plans, cinema, booth, memories, faith and device settings.
- Mobile Christmas portal at /hub/christmas/ with proposed activities, local draft dates, tentative ICS export, suggested films, local-only gallery preview and links to Family Booth and Family TV.
- Family Booth remains the existing app; no new media catalogue. Schedule entries are proposals, not confirmed family commitments. Suggested films do not assert streaming availability.
- TV Christmas World is reachable through regular rail when active, and settings support regular mode. Restore a TV local override using /hub/?christmas=auto (or on), reload. Global switch lives in season.js.
- Public/static files contain only generic ideas and placeholders; no personal photos, calendar records or private assets. No new DB writes.

## Cross-thread contract
Schedule: existing schedule/calendar remains authoritative. The portal is a draft/ICS handoff, not a second shared calendar. Next: identify the actual schedule provider and display approved events; do not publish dates without confirmation.
TV: keep existing Watch, worlds, spotlight, D-pad and release mechanism. Christmas skin is additive. Temporary Christmas exception authorised 7 Dec; explicitly reviewed non-sensitive finished media may use existing public pathway. See [exception and January security backlog](christmas-media-exception.md). No sensitive media through anon Watch. Dedicated TV playback still requires implementation.
Gallery: canonical content_items + existing Family Media architecture. Reserve Christmas 2026, Chessington adventure and Photo Booth grouping; do not duplicate assets or create public buckets. Current gallery preview is device-local, not a saved collection.
Studio: Family Booth initial 4 templates; versioned reusable assets and audio library remain future. Use approved finished derivatives only. Elsie/Emma worlds and Academy retain their normal identity; festive activity proposals can be routed from the portal without altering existing worlds.
Control: shared Christmas portal is linked in central control; device setting only, no authenticated household-wide remote setting yet.
Faith: suggested family reading, gratitude, kindness and carols.
Privacy: live display is currently display-only/anonymous (surface init bypasses pairing). Temporary owner-authorised exception is limited to reviewed finished media suitable for public access; full household-only architecture remains a January 2027 priority. See docs/family-booth-christmas.md and family-media-google-photos.md.

## Acceptance and rollback
Static syntax checks and matching stamped module content. Physical TV check: boot, existing home/Watch, D-pad enter Christmas, all six sections and Back, animation performance, switch off then restore via URL; verify no playback interruptions. Phone: check portrait layout, planner dates and ICS, local preview, booth link. Actual deployment and device tests pending. Roll back globally with config.mode=off plus a new stamped release, or revert commit; existing media untouched. Calendar sync, private gallery/TV publishing and full template library are not delivered.

## Christmas media collections continuation — 7 December
- Shared read-only catalogue module filters canonical approved, explicitly reviewed exception media to the Christmas namespace. It validates stored path and URL, and reads existing public storage without expanding permissions.
- Portal Gallery now loads and filters actual published media. TV Christmas Photo Booth and Christmas Memories now browse the same records and offer photo/video playback, mixed Play All, refresh and remote navigation. Watch groups Christmas videos into dedicated shelves while retaining the regular video catalogue. No originals uploaded by this release.
- Existing schedule.html is a redirect to the root, not an operational shared schedule. Keep the portal's tentative ICS handoff until the authoritative calendar is identified; no unapproved events or public schedule exposure.
- Live device testing remains outstanding. The exception is not household security; use only reviewed public-suitable files. January backlog remains unchanged.

- Booth review handoff opens a same-origin publishing tab and transfers the rendered Blob locally via postMessage, with source/origin checks. No upload occurs until adult confirmation. Manual file fallback remains. Watch includes a direct shortcut to the Christmas photo/film gallery during the season, in addition to video shelves.

## Entertainment and ambience — 8 December
- Calendar integration explicitly paused by owner. Calendar API reported enabled; Academy calendar sharing reported complete. Google Cloud project owner account identified; existing web client has the Family OS domain and Supabase callback. Next time verify Calendar scopes and Audience/test users, then authorize Family account and verify private read access; no live connection or event writes yet. Never publish children's schedules to anonymous TV endpoints.
- New Christmas ambience World: procedural animated fireplace, snowy evening, and lit tree. Singalong has public-domain Silent Night (first verse) and Jingle Bells (chorus), with original synthesized instrumental arrangements, optional generated fire crackle, silent default for ambient scenes (explicit carol selection starts accompaniment), controls auto-hide on TV, no third-party assets or streaming dependencies. TV remote: left/right scenes, up/down sound, OK pause/resume, Back exits; audio stopped and animation cancelled on exit or destination cleanup. Reduced-motion users start with animation paused. Mobile standalone at /hub/christmas/ambience.html.
- Added cinema suggestions Klaus and A Charlie Brown Christmas; no streaming entitlement or availability claims, no third-party film playback. This is a local ambience and singalong build, not a licensed streaming service. Real TV performance/audio and the exact musical rendition still require device review. No user media, calendars, database permissions or credentials changed.

## Christmas Creative Pack v1 — 8 December
- 35 original SVG artwork files: 9 transparent frames (3 treatments × 3 formats), 8 stickers, 18 title cards; 6 browser-generated original WAV sound cues. Shared manifest, preview/save gallery and usage notes at /hub/christmas/creative/. Artwork and sounds contain no personal media. Native portrait 1080×1920, TV 1280×720, square 1080×1080.
- Family Booth supports Christmas Heritage, Noël Editorial and Winter Light, plus optional upper-left/right sticker, original artwork frames, film title cards, 0.32-second dip-to-theme cuts and optional quiet synthesized cues. Preview and render use the same assets; no upload until adult review. Film rendering is still browser-dependent. Title cards have fixed text; arbitrary user templates not yet supported. Sound effects are procedural, not recorded foley. No changes to calendar or permissions.
- Next: listen/visual test on actual devices, verify large portrait rendering and publishing size cap, improve cinematic production assets after family feedback. Existing review flow remains unchanged.

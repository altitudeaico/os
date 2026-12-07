# Family Booth — Christmas 2026

## Status
Local-first browser MVP at `hub/family-booth/index.html`. Standalone, no changes to the existing TV, schedule, gallery or database. Four original Canvas templates: Card, Strip, Mini Film, Snow Globe. Capture via camera, optional microphone, 3-second photo countdown, 30-second video recording, and upload up to 8 photos/videos (150 MB each). Personalise colours, text, aspect ratio, snow, lights, family signature and image fit. PNG photo outputs; locally recorded video output in browser-supported WebM/MP4. Mini Film uses up to 12 seconds per video and 3 seconds per photo in selection order, with original video audio where browser support permits. No soundtrack library in MVP. No external scripts, analytics, uploads, or network calls from the booth itself.

## Cross-thread contract
- Christmas master: seasonal identity and template pack; the permanent app should become season-independent. Christmas season may be deactivated without deleting completed media.
- Creative Studio: maintain original artwork, overlays, typography, animation timelines, audio provenance and versioned templates. Current four built-in templates are first-pass code-based designs; asset-driven template manifest is next, not delivered. Proposed declarative manifest: id, version, season, permitted media types/count, aspect ratios, ordered layers with local assets, editable fields, timing, audio policy. Validate inputs; never execute arbitrary template scripts.
- Family Media/Gallery: retain originals and approved derivatives, one canonical `content_items` record for each asset, source/derivative relation and booth/session metadata (schema to inspect before changing). Use private `family-media` storage and verified household-only authenticated access. No new general media catalogue. Originals/derivatives must not be stored in legacy public buckets.
- Schedule: optionally associate creation with existing event_id, e.g. Christmas 2026 / family movie night. Do not create duplicate events.
- Family TV: dedicated Christmas Photo Booth shelf/collection in Media, plus approved outputs in general media. Existing Watch module currently reads `watch_catalog` with an anonymous credential and is video-only. Do not expose private media or signed URLs through anonymous catalogue/RLS. Add household-authenticated catalogue and signed-URL playback, and image viewing/slideshow (or explicit TV video derivative). Provide Play All, D-pad focus and BACK behaviour. Reuse existing TV release/stamping process. Seasonal shelf may be hidden outside season; archive remains accessible through Gallery/media. No change to current TV navigation or CSS in MVP.
- Publish: explicit review/approval before household publication; queue status draft -> rendering -> ready -> approved -> published (operational state, map onto existing canonical lifecycle). Retry idempotently; keep source and output private. Do not enable publish until household identity, authorization and playback have passed live checks.

## Gate for live media integration
The existing docs describe anon read/write on some tables and nine legacy public buckets. The watch frontend uses an anon catalogue. A private bucket name alone is not enough: verify storage policies and authenticated membership, authenticated catalogue filtering, signed URL expiry, and unauthorized access denial. No credentials in client beyond normal public auth configuration, no service-role keys.

## Acceptance tests
1. Open on Android Chrome and iOS Safari; camera/mic permission allow/deny; upload fallback; take three countdown photos and make a strip.
2. Choose photo, customise message, palette, lights/snow, 16:9, portrait and square; download PNG and verify correct size/content. Verify real faces kept in frame with contain option.
3. Record a short video with speech, upload mixed clips/photos, render film in foreground, play exported file, confirm original sound, timing, orientation and supported output codec. Test cancellation and permission denial, malformed files, unsupported HEIC/MOV, file/count limits, mobile memory and long clips. Rendering takes real time; page must remain foregrounded.
4. Verify browser network shows no media upload. Confirm tracks stop when leaving or closing camera.
5. Once secure integration is implemented: approved PNG and video show in TV Media and Christmas Photo Booth, Gallery uses same canonical records, signed links expire and unauthorized users cannot read; regular TV continues working when seasonal mode off.
6. Use synthetic media first; no real family footage until access controls verified.

## Rollout
Ship isolated local preview first. Device camera/codec tests and household publishing are not verified by static syntax checks. TV and Gallery integration, template asset pipeline, soundtrack selection and persistent sessions are subsequent implementation stages, not represented as working features.

## 7 December owner decision — temporary exception
See [Christmas media exception](christmas-media-exception.md). The existing bucket is public in the live database; the earlier private-state finding is historical. The exception permits explicitly confirmed non-sensitive finished media only. No automatic upload, no permission widening. Full security gates remain for sensitive content. January 2027 is the remediation priority.

## 7 December continuation
Approved exception outputs now have a direct local handoff to the review page. The Christmas Gallery and TV Photo Booth browse the same canonical content_items; TV supports photos, videos and Play All. Existing Watch video shelves and Christmas Gallery shortcut are connected. No upload until adult confirmation. Device testing remains outstanding.

# Temporary Christmas media exception — 7 December 2026

Owner decision (Bolaji, 7 Dec 2026): use existing media storage for Christmas 2026 as a temporary exception; invest in a more secure architecture in the New Year.

Live verification on 7 Dec: the existing family-media bucket is PUBLIC (contrary to the historical checkpoint). Storage policies permit public SELECT, INSERT and DELETE in that bucket. content_items has a public ALL policy; Watch reads an anonymous catalogue. Public file URLs and catalogue entries are not household-private; no claim of security based on obscurity or noindex. The exception does not authorise changing RLS, opening more buckets, exposing credentials, or silently uploading originals.

Scope: explicitly reviewed, non-sensitive finished Christmas photos/video only, through the current bucket and canonical content_items, with a public-access warning and deliberate confirmation at upload. Keep raw and sensitive footage local; no automatic publication. Do not include identifying names/location in titles or upload material not suitable for public access. No permission expansion. Existing assets are not migrated or changed by this release.

Review in January 2027, proposed target 6 January 2027 in line with season end. Stop new exception uploads after that date; existing URLs remain public until migrated/revoked. Prioritise a real household auth model, TV pairing, scoped RLS, private buckets, signed delivery, catalogue authorization, migration of already-public assets, negative authorization tests, and retirement of legacy public endpoints. Verify access on each device. Record migration and link replacement plan before switching; avoid loss of family memories. The date is a proposed review deadline, not a scheduled meeting.

This record supersedes earlier Christmas publishing gates only for the explicitly confirmed temporary pathway. Full security remains an outstanding priority. No actual family media has been uploaded by the assistant.

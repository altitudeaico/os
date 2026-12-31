# New Year 2027 on Family TV

Home card "New Year 2027" (dest `newyear`, straight after Home) opens `hub/fos-newyear.js`: the opening with the four characters, a vision board each for Daddy, Mummy, Elsie, Emma and all of us, and the 2026 film. Pictures and words are added from a phone at `/hub/newyear/`.

- **Privacy.** The site and the `os-assets` store are public, so each picture is made smaller, stripped of its hidden details and encrypted on the phone (AES-256-GCM) before it is sent. The store holds only `visionboards2027/<who>-<time>-<random>.bin`. The key is the 2026 film's key, so one code opens both. The opening and the characters are encrypted too; the card art shows nobody.
- **The square (QR code) on the TV carries the key** after the `#`, which browsers do not send to the site. Whoever scans it can open the boards and the film. The phone page removes it from the address at once.
- **Limits.** The store's rules let anyone with the site's public key add or delete files, so a stranger could delete a board picture, though not see one or fake one. Keep the original photos. A private store would fix this.
- **If the film code changes**, the old board pictures cannot be opened. Run `scripts/lock-newyear.py` again too.
- **Midnight:** if the boards screen is open as 2027 begins, the opening plays by itself.
- Tests: `node tests/newyear-tv.cjs`.

# New Year 2027 on Family TV

Home card "New Year 2027" (dest `newyear`, straight after Home) opens `hub/fos-newyear.js`: the opening with the four characters, a vision board each for Daddy, Mummy, Elsie, Emma and all of us, and the 2026 film. Pictures and words are added from a phone at `/hub/newyear/`.

- **No code, by Bolaji's choice (31 Dec 2026).** The opening, the boards and the phone page open for anyone who has the address. Pictures are made smaller and lose their hidden details (such as location) on the phone, and sit scrambled in the public `os-assets` store under `visionboards2027/`, but the key is in the page, so treat the boards as visible to anyone who finds it, and changeable by them.
- **The 2026 film keeps its own code**, asked once per TV, because it shows other families' children.
- Pictures sent in the first minutes used the film's key. They open only on a TV or phone that knows the film's code.
- **Midnight:** if the boards screen is open as 2027 begins, the opening plays by itself.
- Tests: `node tests/newyear-tv.cjs`.

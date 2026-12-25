# Grandma's Birthday on Family TV

Home card "Grandma's Birthday" (dest `grandma`, straight after Home) opens `hub/fos-grandma.js`: films, a photo gallery and a slideshow.

- **Currently open, with no code** (owner's decision, 25 December 2026): `vault.json` includes the key, so anyone who opens the site can see the films and photos. The points below about the code apply only if the vault is locked again.
- **How the files are kept.** This repository, the website and the current media bucket are all public, and these are private family photos including children. So each file in `hub/grandma/vault` is encrypted (AES-256-GCM, key from a 16 digit family code by PBKDF2-SHA256, 600,000 rounds). Titles and small previews are inside the encrypted index too. File sizes and the number of files can still be seen.
- **The code** is entered once on each TV with the remote. The TV keeps the key made from it, and nothing is sent anywhere. The code is never in this repository. Anyone who has the code can open the files.
- **Adding or changing films and photos, or changing the code:** run `scripts/grandma-vault.py` on a local folder (add `--open` for no code), then `scripts/tv-release.sh`. A new vault asks every TV for the code again. Old encrypted copies stay in git history, so a new code does not lock copies made with the old one.
- **Control:** the card can be renamed, moved or hidden in Home control, like the others.
- Tests: `node tests/grandma-tv.cjs`.

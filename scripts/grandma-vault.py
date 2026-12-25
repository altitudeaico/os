#!/usr/bin/env python3
"""Lock a folder of family photos and films for hub/grandma/vault.

This repository and its website are public, so nothing readable is ever committed:
every file is encrypted (AES-256-GCM) with a key made from the family code.
With --open the key is published beside the files: no code to enter, and anyone on the site can see them.

  FAMILY_CODE=<16 digits> python3 scripts/grandma-vault.py <folder>
  python3 scripts/grandma-vault.py <folder> --open

<folder>/collection.json lists what to include, in order:
  {"films":[{"file","title","line","poster"}],"photos":[{"file","group"}]}
Never commit the folder or the code. A new code means running this again and entering it on each TV.
Needs: pip install cryptography pillow
"""
import base64, hashlib, io, json, os, re, secrets, sys
from pathlib import Path
from PIL import Image
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROUNDS = 600_000
OPEN = "--open" in sys.argv
code = "".join(secrets.choice("0123456789") for _ in range(16)) if OPEN else re.sub(r"\D", "", os.environ.get("FAMILY_CODE", ""))
if len(code) != 16:
    sys.exit("Set FAMILY_CODE to the 16 digit family code, or use --open for no code.")
src = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "hub/grandma/vault"
out.mkdir(parents=True, exist_ok=True)
for old in out.iterdir():
    old.unlink()
salt = secrets.token_bytes(16)
key = hashlib.pbkdf2_hmac("sha256", code.encode(), salt, ROUNDS, 32)
box = AESGCM(key)


def lock(data, name=None):
    name = name or secrets.token_hex(8) + ".bin"
    iv = secrets.token_bytes(12)
    (out / name).write_bytes(iv + box.encrypt(iv, data, None))
    return name


def small(path, size):
    im = Image.open(path).convert("RGB")
    im.thumbnail(size)
    b = io.BytesIO()
    im.save(b, "JPEG", quality=74)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode(), im.width, im.height


want = json.loads((src / "collection.json").read_text())
films = []
for f in want["films"]:
    data = (src / f["file"]).read_bytes()
    films.append({"id": lock(data), "bytes": len(data), "title": f["title"], "line": f["line"], "poster": small(src / f["poster"], (540, 960))[0]})
photos = []
for p in want["photos"]:
    thumb, w, h = small(src / p["file"], (420, 300))
    photos.append({"id": lock((src / p["file"]).read_bytes()), "group": p["group"], "thumb": thumb, "w": w, "h": h})
index = lock(json.dumps({"films": films, "photos": photos}).encode())
head = {"salt": base64.b64encode(salt).decode(), "rounds": ROUNDS, "index": index}
if OPEN:
    head["key"] = base64.b64encode(key).decode()
(out / "vault.json").write_text(json.dumps(head) + "\n")
print(f"Locked {len(films)} films and {len(photos)} photos.")

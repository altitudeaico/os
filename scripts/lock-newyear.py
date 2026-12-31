#!/usr/bin/env python3
"""Scramble the New Year opening and the four characters for the public site.

  scripts/lock-newyear.py OPENER.mp4 daddy.webp mummy.webp elsie.webp emma.webp

Uses the open key in hub/newyear/boards.js, so nobody is asked for a code. This is not real privacy.
"""
import base64,json,os,re,secrets,sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
out=Path(__file__).resolve().parent.parent/'hub/newyear'
key=AESGCM(base64.b64decode(re.search(r"OPEN='([^']+)'",(out/'boards.js').read_text())[1]))
for old in out.glob('*.bin'): old.unlink()
pack={}
for name,path in zip(('opener','daddy','mummy','elsie','emma'),sys.argv[1:6],strict=True):
    iv=os.urandom(12);f=secrets.token_hex(8)+'.bin';(out/f).write_bytes(iv+key.encrypt(iv,Path(path).read_bytes(),None));pack[name]=f
(out/'pack.json').write_text(json.dumps(pack)+'\n');print('locked',len(pack),'files')

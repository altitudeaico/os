#!/usr/bin/env python3
"""Scramble the New Year opening and the four characters for the public site.

  scripts/lock-newyear.py CODE_FILE OPENER.mp4 daddy.webp mummy.webp elsie.webp emma.webp

Uses the same lock as the 2026 film (hub/roundup2026/lock.json), so a TV that knows the film's code opens both.
CODE_FILE stays outside this repository.
"""
import base64,hashlib,json,os,re,secrets,sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
code=re.sub(r'\D','',Path(sys.argv[1]).read_text());hub=Path(__file__).resolve().parent.parent/'hub';out=hub/'newyear'
j=json.loads((hub/'roundup2026/lock.json').read_text());c=base64.b64decode(j['check'])
key=AESGCM(hashlib.pbkdf2_hmac('sha256',code.encode(),base64.b64decode(j['salt']),j['rounds']))
assert key.decrypt(c[:12],c[12:],None)==b'ok','not the film code'
for old in out.glob('*.bin'): old.unlink()
pack={}
for name,path in zip(('opener','daddy','mummy','elsie','emma'),sys.argv[2:7],strict=True):
    iv=os.urandom(12);f=secrets.token_hex(8)+'.bin';(out/f).write_bytes(iv+key.encrypt(iv,Path(path).read_bytes(),None));pack[name]=f
(out/'pack.json').write_text(json.dumps(pack)+'\n');print('locked',len(pack),'files')

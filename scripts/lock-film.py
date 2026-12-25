#!/usr/bin/env python3
"""Scramble the You Showed Up film for the public site.

  scripts/lock-film.py FILM.mp4 CODE_FILE

Writes hub/showedup/<id>.bin and hub/showedup/lock.json, and removes older copies.
CODE_FILE holds the 12 number code. Keep it outside this repository; it is never written here.
"""
import base64,hashlib,json,os,re,secrets,sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
film=Path(sys.argv[1]).read_bytes();code=re.sub(r'\D','',Path(sys.argv[2]).read_text())
assert len(code)==12,'the code must be 12 numbers'
assert len(film)<50e6,'film over 50 MB'
out=Path(__file__).resolve().parent.parent/'hub/showedup';salt=os.urandom(16);rounds=600000
key=AESGCM(hashlib.pbkdf2_hmac('sha256',code.encode(),salt,rounds))
def seal(b):
    iv=os.urandom(12);return iv+key.encrypt(iv,b,None)
for old in out.glob('*.bin'): old.unlink()
name=secrets.token_hex(8)+'.bin';data=seal(film);(out/name).write_bytes(data);b=lambda x:base64.b64encode(x).decode()
(out/'lock.json').write_text(json.dumps(dict(salt=b(salt),rounds=rounds,check=b(seal(b'ok')),film=name,size=len(data)))+'\n')
print('locked',name,len(data))

#!/usr/bin/env python3
"""Scramble the 2026 family film, Look What We Made, for the public site.

  scripts/lock-roundup.py FILM.mp4 CODE_FILE [--open]

--open publishes the key too, so nobody is asked for the code (how the film is now).

Writes hub/roundup2026/<id>.bin (several parts) and hub/roundup2026/lock.json, and removes older copies.
CODE_FILE holds the 12 number code. Keep it outside this repository; it is never written here.
"""
import base64,hashlib,json,os,re,secrets,sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
film=Path(sys.argv[1]).read_bytes();code=re.sub(r'\D','',Path(sys.argv[2]).read_text())
assert len(code)==12,'the code must be 12 numbers'
assert len(film)<120e6,'film over 120 MB'
out=Path(__file__).resolve().parent.parent/'hub/roundup2026';salt=os.urandom(16);rounds=600000
make=lambda salt: AESGCM(hashlib.pbkdf2_hmac('sha256',code.encode(),salt,rounds))
key=None
try: # same code as before: keep the salt, so TVs that already know the code are not asked again
    was=json.loads((out/'lock.json').read_text());c=base64.b64decode(was['check']);k=make(base64.b64decode(was['salt']))
    if was['rounds']==rounds and k.decrypt(c[:12],c[12:],None)==b'ok': key,salt=k,base64.b64decode(was['salt'])
except (OSError,KeyError,ValueError,InvalidTag): pass
print('same code, TVs stay unlocked' if key else 'new code, every TV will ask for it')
key=key or make(salt)
def seal(b):
    iv=os.urandom(12);return iv+key.encrypt(iv,b,None)
for old in out.glob('*.bin'): old.unlink()
b=lambda x:base64.b64encode(x).decode();parts=[];STEP=30_000_000 # GitHub warns above 50 MB a file
for i in range(0,len(film),STEP):
    name=secrets.token_hex(8)+'.bin';data=seal(film[i:i+STEP]);(out/name).write_bytes(data);parts.append(dict(file=name,size=len(data)))
lock=dict(salt=b(salt),rounds=rounds,check=b(seal(b'ok')),parts=parts)
if '--open' in sys.argv: lock['open']=b(hashlib.pbkdf2_hmac('sha256',code.encode(),salt,rounds)) # no code asked for: anyone can watch
(out/'lock.json').write_text(json.dumps(lock)+'\n')
print('locked',len(parts),'parts',sum(p['size'] for p in parts))

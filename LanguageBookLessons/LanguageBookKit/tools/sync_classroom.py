"""Maintainer utility. Capture changes against the hash-pinned preview after first launch."""
import difflib
import hashlib
import json
from pathlib import Path

tools = Path(__file__).resolve().parent
root = tools.parents[1]
manifest = json.loads((tools / 'player.json').read_text())
patches = {}
for name in ['book.js','book.css','dialogue.js','index.html','reader.js','teacher.js','tutor.js','coaching.js','stage.js','scenery.js']:
    digest = manifest.get('1v1/en-ja/book/' + name)
    old = (tools.parent / '.cache' / digest).read_bytes() if digest else b''
    if digest and hashlib.sha256(old).hexdigest() != digest:
        raise ValueError(name)
    before = old.decode().splitlines(True)
    new = (root / name).read_bytes()
    after = new.decode().splitlines(True)
    changes = [[i,j,after[k:l]] for op,i,j,k,l in difflib.SequenceMatcher(None,before,after,autojunk=False).get_opcodes() if op!='equal']
    patches[name] = {'sha256':hashlib.sha256(new).hexdigest(), 'changes':changes}
(tools / 'classroom.json').write_text(json.dumps(patches,ensure_ascii=False,indent=2)+'\n')

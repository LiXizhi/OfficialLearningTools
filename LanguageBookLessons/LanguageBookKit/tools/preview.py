"""Serve one validated student book and the pinned classroom on loopback only."""
import hashlib
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

base = 'https://cdn.keepwork.com/keepwork/cdn/hujiang/8bd7b1a/'
manifest = json.loads(Path(__file__).with_name('player.json').read_text())
cache = Path('.cache')
cache.mkdir(exist_ok=True)
def asset(entry):
    name, digest = entry
    target = cache / digest
    data = target.read_bytes() if target.is_file() else b''
    if hashlib.sha256(data).hexdigest() != digest:
        with urllib.request.urlopen(base + name, timeout=30) as res:
            data = res.read()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError('播放器版本发生变化 ' + name)
        target.write_bytes(data)
    return '/' + name, data

student = Path(sys.argv[1])
data = json.loads(student.read_bytes())
if data.get('format') != 'language-book/1' or any(set(r)-{'source','image','plan','art'} for r in data['pages']):
    raise ValueError('只允许预览学生版')
with ThreadPoolExecutor(6) as pool:
    files = dict(pool.map(asset, manifest.items()))
# The release reader predates inline art. Overlay trusted kit modules only.
prefix = '/1v1/en-ja/book/'
for module in ['author.js', 'art.js', 'native.js']:
    files[prefix+module] = (Path(__file__).resolve().parents[1] / module).read_bytes()
# Apply only kit-owned line changes to the pinned player, never student code.
for name, patch in json.loads(Path(__file__).with_name('classroom.json').read_text()).items():
    lines = files.get(prefix+name,b'').decode().splitlines(True)
    for start, end, replacement in reversed(patch['changes']):
        lines[start:end] = replacement
    updated = ''.join(lines).encode()
    if hashlib.sha256(updated).hexdigest() != patch['sha256']:
        raise ValueError('课堂版本不匹配 ' + name)
    files[prefix+name] = updated
stage = files[prefix+'stage.js']
marker = b'const part = models[name] ?'
if stage.count(marker) != 1:
    raise ValueError('请检查播放器模型加载接口')
files[prefix+'stage.js'] = stage.replace(marker, b"const part = typeof name === 'object' ? e.customPart(name, x, z, angle, 1) : models[name] ?")
files['/student.json'] = json.dumps(data).encode()
files['/'] = b"""<!doctype html><meta charset=utf-8><title>Language Book</title>
<p>Opening book...</p><script type=module>
import {draft} from './1v1/en-ja/book/drafts.js';
import {studentEdition} from './1v1/en-ja/book/author.js';
try {
const b=studentEdition(await (await fetch('./student.json')).json());
await draft(b.id,b);
location.replace('./1v1/en-ja/book/index.html?draft='+encodeURIComponent(b.id)+'&practice=1');
} catch(e){document.querySelector('p').textContent=e.message}
</script>"""
files['/1v1/en-ja/book/studio.html'] = b'<a href="https://github.com/LiXizhi/LanguageBookKit">Codex Skill</a>'
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        key = urlsplit(self.path).path
        if key not in files or self.headers.get('Host') != '127.0.0.1:'+str(self.server.server_port):
            return self.send_error(404)
        data = files[key]
        mime = {'.json':'application/json','.js':'text/javascript','.css':'text/css'}.get(Path(key).suffix,'text/html')
        self.send_response(200)
        self.send_header('Content-Type', mime+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1',0),Handler)
print('http://127.0.0.1:%d/'%server.server_port,flush=True)
server.serve_forever()

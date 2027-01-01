"""Extract slide text in presentation order. Never send source material to a service."""
import argparse
import json
import posixpath
import re
import uuid
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

def slides(path):
    if path.suffix.lower() == '.txt':
        return [p.strip() for p in re.split(r'(?m)^[ \t]*---[ \t]*$', path.read_text(encoding='utf-8-sig'))]
    if path.suffix.lower() != '.pptx':
        raise ValueError('请使用 PPTX 或用单独一行 --- 分页的 TXT')
    with zipfile.ZipFile(path) as z:
        def xml(name):
            if z.getinfo(name).file_size > 16_000_000:
                raise ValueError('幻灯片 XML 过大')
            return ET.fromstring(z.read(name))
        refs = {i.attrib['Id']: i.attrib['Target'] for i in xml('ppt/_rels/presentation.xml.rels')
                if i.get('TargetMode') != 'External'}
        pages = []
        for slide in xml('ppt/presentation.xml').findall('{*}sldIdLst/{*}sldId'):
            rid = next(k for k in slide.attrib if k.endswith('}id'))
            target = posixpath.normpath(posixpath.join('/ppt', refs[slide.get(rid)])).lstrip('/')
            if not re.fullmatch(r'ppt/slides/slide[0-9]+\.xml', target):
                raise ValueError('无法解析幻灯片路径')
            paragraphs = [''.join(t.text or '' for t in p.iterfind('.//{*}t')).strip()
                          for p in xml(target).iterfind('.//{*}p')]
            pages.append('\n'.join(filter(bool, paragraphs)))
    return pages

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('slug')
    parser.add_argument('source', type=Path)
    parser.add_argument('--lang', choices=['en-US', 'ja-JP'], required=True)
    parser.add_argument('--title', required=True)
    args = parser.parse_args()
    if not re.fullmatch('[a-z0-9][a-z0-9-]{0,63}', args.slug):
        parser.error('课号使用小写字母、数字和短横线')
    pages = slides(args.source)
    if not pages:
        parser.error('没有幻灯片')
    folder = Path('work') / args.slug
    folder.mkdir(parents=True, exist_ok=True)
    data = dict(id=str(uuid.uuid4()), title=args.title, lang=args.lang,
                pages=[dict(source=s, script='', plan=None) for s in pages])
    dest = folder / 'book.json'
    with dest.open('x', encoding='utf-8') as file:
        json.dump(data, file, ensure_ascii=False, indent=2)
    print(dest, len(pages), '页。需补文字的页', [i+1 for i,p in enumerate(pages) if not p])

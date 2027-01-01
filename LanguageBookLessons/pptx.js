// Read OOXML text in presentation order, ignoring macros, remote links and embedded files.
export async function slides(file) {
  if (file.size > 100 * 1024 ** 2) throw Error('请使用 100 MB 以内的 PPTX');
  const bytes = new Uint8Array(await file.arrayBuffer()),
    v = new DataView(bytes.buffer);
  const u16 = (i) => v.getUint16(i, true),
    u32 = (i) => v.getUint32(i, true),
    decoder = new TextDecoder();
  let end = bytes.length - 22;
  for (; end >= 0 && end >= bytes.length - 65557 && u32(end) !== 0x06054b50; end--) {}
  if (end < 0 || u32(end) !== 0x06054b50) throw Error('请选择未加密的 .pptx');
  const files = new Map();
  let pos = u32(end + 16),
    budget = 32 * 1024 ** 2;
  for (let i = 0; i < u16(end + 10); i++) {
    if (u32(pos) !== 0x02014b50) throw Error('PPTX 目录损坏');
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + u16(pos + 28)));
    files.set(name, pos);
    pos += 46 + u16(pos + 28) + u16(pos + 30) + u16(pos + 32);
  }
  async function xml(name) {
    const f = files.get(name);
    if (f === undefined) throw Error('缺少 ' + name);
    const local = u32(f + 42),
      offset = local + 30 + u16(local + 26) + u16(local + 28);
    const data = bytes.subarray(offset, offset + u32(f + 20));
    let stream = new Blob([data]).stream();
    if (u16(f + 10) === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'));
    const chunks = [];
    for await (const chunk of stream) {
      budget -= chunk.length;
      if (budget < 0) throw Error('课件文字过大，请分课次导入');
      chunks.push(chunk);
    }
    const str = await new Blob(chunks).text();
    if (/<!DOCTYPE/i.test(str)) throw Error('不支持带 DTD 的课件');
    const doc = new DOMParser().parseFromString(str, 'application/xml');
    if (doc.querySelector('parsererror')) throw Error('无法解析 ' + name);
    return (tag, root = doc) => Array.from(root.getElementsByTagNameNS('*', tag));
  }
  const pres = await xml('ppt/presentation.xml'),
    rel = await xml('ppt/_rels/presentation.xml.rels');
  const paths = new Map(rel('Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]));
  const pages = [];
  for (const item of pres('sldId')) {
    const id = Array.from(item.attributes).find((a) => a.localName === 'id' && a.namespaceURI)?.value;
    const path = paths.get(id)?.replace(/^\/ppt\//, '');
    if (!/^slides\/slide\d+\.xml$/.test(path)) throw Error('无法定位幻灯片');
    const slide = await xml('ppt/' + path);
    pages.push(
      slide('p')
        .map((p) =>
          slide('t', p)
            .map((t) => t.textContent)
            .join(''),
        )
        .filter(Boolean)
        .join('\n'),
    );
  }
  return pages;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('the four library links load the complete lessons from a clean checkout', async (t) => {
  const html = await readFile(new URL('./library.html', import.meta.url), 'utf8');
  const expected = new Map([['l1', 13], ['l4', 8], ['en', 10], ['ja', 16]]);
  const ids = new Set();
  const location = { search: '' };
  globalThis.location = location;
  t.after(() => { delete globalThis.location; });
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url.href, new URL('./books/' + new URLSearchParams(location.search).get('lesson') + '.json', import.meta.url).href);
    return new Response(await readFile(url));
  });
  for (const [, key] of html.matchAll(/href="index\.html\?lesson=(\w+)"/g)) {
    location.search = '?lesson=' + key;
    const { course, isJa } = await import('./course.js' + location.search);
    assert.equal(course.pages.length, expected.get(key), key);
    assert.equal(isJa, key === 'ja');
    ids.add(course.id);
    expected.delete(key);
  }
  assert.equal(expected.size, 0);
  assert.equal(ids.size, 4);
});

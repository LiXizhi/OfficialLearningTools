import { test } from 'node:test';
import assert from 'node:assert/strict';
import { english } from './course.js';
import { japanese } from './japanese.js';
import { setPieces } from './scenery.js';
import { validateAsset } from './engine/v3/geometry.js';

test('scenery stays within the paper model budget and preserves all lesson targets', () => {
  const interactive = rows => rows.filter(row => row[7]);
  for (const book of [english, japanese]) {
    for (const p of book.pages) {
      const rows = setPieces(p, book === japanese);
      assert.deepEqual(interactive(rows), interactive(p.stage));
      const assets = rows.map(row => row[0]).filter(name => typeof name === 'object');
      assert.ok(assets.length >= 2 && assets.length <= 4);
      assert.ok(assets.reduce((n, asset) => n + validateAsset(asset), 0) <= 24000);
    }
  }
});
